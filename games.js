/* Fade Chess – My games: turns the mistakes from your own games into puzzles.
   Copyright (c) 2026 Bernd Marquardt. All rights reserved.
   This file only exchanges UCI text messages with the separate Stockfish.js engine
   (folder engine/, GPL-3.0, see engine/LICENSE-stockfish.txt), which runs in its own Web Worker. */
(function(){
if(typeof puzzles==='undefined' || typeof prog==='undefined' || typeof pick!=='function') return;
const T=(de,en)=>tr(de,en);
const OG={SET:'My games', ENGINE:'engine/stockfish-19-lite-single.js',
  N1:40000,      // nodes per game position (first pass)
  N2:250000,     // nodes to confirm a candidate and to extend its solution
  WIN:0.8,       // … and so does any other clearly winning move when the best move wins
  TIE:0.12,      // moves this close to the best one count as correct too
  LOSS:0.2,      // a move counts as a mistake from this loss of winning chances (scale −1 … +1)
  GAP:0.2,       // the solution must be this much better than the second-best move
  PER_GAME:4, NEED:3, EVERY:10, MIN_PLY:6, MAX_PLY:240,
  MORE:3};       // a solution is extended by up to this many further moves of yours, as long as each one is clearly best
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
function own(){ const o=prog.own||(prog.own={}); o.seen=o.seen||{}; o.st=o.st||{}; if(o.mix===undefined) o.mix=true; return o; }
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=(s,n)=>String(s||'').replace(/[^\w .\-]/g,'').slice(0,n||30);
const wc=cp=>2/(1+Math.exp(-0.00368208*cp))-1;
const val=x=>x.mate!=null ? (x.mate>0?1:-1) : wc(x.cp);

// ---------- position with castling rights and move counters (the trainer's own model keeps neither) ----------
function State(fen){ const f=fen.split(' '); this.p=parseFEN(fen); this.rights=(f[2]&&f[2]!=='-')?f[2]:''; this.half=+f[4]||0; this.full=+f[5]||1; }
State.prototype.fen=function(){ const p=this.p; let s=''; for(let r=0;r<8;r++){ let e=0; for(let f=0;f<8;f++){ const c=p.b[r*8+f]; if(c){ if(e){ s+=e; e=0; } s+=c; } else e++; } if(e) s+=e; if(r<7) s+='/'; }
  return s+' '+p.turn+' '+(this.rights||'-')+' '+(p.ep||'-')+' '+this.half+' '+this.full; };
State.prototype.step=function(u){ const p=this.p, a=u.slice(0,2), b=u.slice(2,4), pc=p.b[sqIdx(a)]||'', cap=!!p.b[sqIdx(b)];
  for(const s of [a,b]){ if(s==='e1') this.rights=this.rights.replace(/[KQ]/g,''); else if(s==='a1') this.rights=this.rights.replace('Q',''); else if(s==='h1') this.rights=this.rights.replace('K','');
    else if(s==='e8') this.rights=this.rights.replace(/[kq]/g,''); else if(s==='a8') this.rights=this.rights.replace('q',''); else if(s==='h8') this.rights=this.rights.replace('k',''); }
  this.half=(pc.toLowerCase()==='p'||cap)?0:this.half+1; if(p.turn==='b') this.full++; this.p=applyMove(p,u); return this; };
State.prototype.clone=function(){ const s=Object.create(State.prototype); s.p=this.p; s.rights=this.rights; s.half=this.half; s.full=this.full; return s; };

// ---------- PGN → games ----------
function splitPGN(text){ return String(text||'').replace(/\r/g,'').split(/(?=\[Event\s+")/).map(s=>s.trim()).filter(s=>/\[\w+\s+"/.test(s)); }
function replay(pgn){ const hdr={}; let body=pgn.replace(/\[(\w+)\s+"([^"]*)"\]/g,(_,k,v)=>{ hdr[k]=v; return ' '; });
  if(hdr.FEN || hdr.SetUp==='1') return {hdr, skip:'setup'}; if(hdr.Variant && !/^standard$/i.test(hdr.Variant)) return {hdr, skip:'variant'};
  body=body.replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ');
  let depth=0, s=''; for(const ch of body){ if(ch==='('){ depth++; continue; } if(ch===')'){ depth=Math.max(0,depth-1); continue; } if(!depth) s+=ch; }
  const toks=s.replace(/\$\d+/g,' ').replace(/\d+\.+/g,' ').trim().split(/\s+/).filter(tk=>/^(?:[NBRQK]?[a-h]?[1-8]?x?[a-h][1-8](?:=?[NBRQ])?|[0O]-[0O](?:-[0O])?)[+#!?]*$/.test(tk));
  const st=new State(START), fens=[st.fen()], moves=[], sans=[];
  for(const tk of toks){ const u=sanToUci(st.p,tk); if(!u) break; moves.push(u); sans.push(tk.replace(/[!?]+/g,'')); st.step(u); fens.push(st.fen()); }
  return {hdr, fens, moves, sans}; }

// ---------- engine (separate program in a Web Worker, spoken to in UCI) ----------
function Engine(){ this.w=null; this.cb=null; this.mpv=0; }
Engine.prototype.start=function(){ const E=this; return new Promise((res,rej)=>{ let done=false, iv=null, to=null;
  const end=(ok,e)=>{ if(done) return; done=true; clearInterval(iv); clearTimeout(to); ok?res():rej(e); };
  try{ E.w=new Worker(OG.ENGINE); }catch(e){ rej(e); return; }
  E.w.onerror=e=>end(false,e);
  E.w.onmessage=ev=>{ const l=String(ev.data); if(!done){ if(/^uciok/.test(l)) end(true); return; } if(E.cb) E.cb(l); };
  to=setTimeout(()=>end(false,new Error('timeout')),45000); iv=setInterval(()=>{ try{ E.w.postMessage('uci'); }catch(e){} },800); E.w.postMessage('uci'); }); };
Engine.prototype.newGame=function(){ this.w.postMessage('ucinewgame'); };
Engine.prototype.eval=function(fen,nodes,mpv){ const E=this; mpv=mpv||2; if(E.mpv!==mpv){ E.w.postMessage('setoption name MultiPV value '+mpv); E.mpv=mpv; } return new Promise(res=>{ const D={}; let term='', slots=0;
  E.cb=l=>{ if(l.startsWith('info')){ if(/ (lower|upper)bound/.test(l)) return;
      const m=l.match(/^info depth (\d+) .*?multipv (\d+) .*?score (cp|mate) (-?\d+).*? pv (.+)$/); if(m){ const d=+m[1], k=+m[2]; (D[d]=D[d]||{})[k]={cp:m[3]==='cp'?+m[4]:null, mate:m[3]==='mate'?+m[4]:null, pv:m[5].trim().split(/\s+/)}; if(k>slots) slots=k; return; }
      const t=l.match(/^info depth 0 score (cp|mate) 0/); if(t) term=t[1]==='mate'?'mate':'draw'; }
    else if(l.startsWith('bestmove')){ E.cb=null; let L={};                    // use the deepest iteration that reported every line, so all values come from the same depth
      for(const d of Object.keys(D).map(Number).sort((x,y)=>y-x)){ let full=true; for(let i=1;i<=slots;i++) if(!D[d][i]){ full=false; break; } if(full){ L=D[d]; break; } }
      const all=[], seen={}; for(let i=1;L[i];i++){ if(seen[L[i].pv[0]]) continue; seen[L[i].pv[0]]=1; all.push(L[i]); } res({a:all[0]||null, b:all[1]||null, all, term}); } };
  E.w.postMessage('position fen '+fen); E.w.postMessage('go nodes '+nodes); }); };
Engine.prototype.stop=function(){ try{ this.w&&this.w.terminate(); }catch(e){} this.w=null; };
const top=r=>r.a ? val(r.a) : (r.term==='mate'?-1:0);   // value of the position for the side to move

// ---------- one game → puzzles ----------
// Three kinds, all from positions where you (not your opponent) went wrong:
//   ownMissed – you had a clearly best move with an advantage and played something else
//   ownSave   – only one move held the position and you played something else
//   ownPunish – the position right after your mistake, seen from the other side: find the refutation
async function analyse(g, eng, ctl, onStep){ const n=g.moves.length, from=Math.max(1,OG.MIN_PLY-1), to=Math.min(n,OG.MAX_PLY); if(to-from<4) return [];
  const E=[]; eng.newGame();
  for(let k=from;k<=to;k++){ if(ctl.stop) return null; E[k]=await eng.eval(g.fens[k],OG.N1); onStep(k-from+1,to-from+1); }
  const cands=[];
  for(let k=from;k<to;k++){ if(((k%2===0)?'w':'b')!==g.color) continue; const a=E[k], b=E[k+1]; if(!a||!a.a||!b) continue;
    const before=val(a.a), loss=before+top(b); if(loss<OG.LOSS) continue;
    const kinds=[]; if(a.b && g.moves[k]!==a.a.pv[0] && before>=0.35) kinds.push('ownMissed');
    if(b.a && b.b && loss>=0.25 && val(b.a)>=0.3) kinds.push('ownPunish');
    if(a.b && g.moves[k]!==a.a.pv[0] && before>=-0.3 && before<0.35) kinds.push('ownSave');
    if(kinds.length) cands.push({k, loss, kinds}); }
  cands.sort((x,y)=>y.loss-x.loss); const out=[];
  for(const c of cands.slice(0,OG.PER_GAME+3)){ if(out.length>=OG.PER_GAME) break;                 // one puzzle per mistake: the first kind that gives a sound puzzle
    for(const t of c.kinds){ if(ctl.stop) return null; const p=await build(g,{t, k:c.k, at:t==='ownPunish'?c.k+1:c.k, loss:c.loss, ea:E[c.k], eb:E[c.k+1]},eng); if(p){ out.push(p); break; } } }
  return out; }
async function build(g,c,eng){ const fen=g.fens[c.at]; const r=await eng.eval(fen,Math.round(OG.N2*1.6),5); if(!r.a||r.all.length<2) return null; const va=val(r.a);
  // accepted = the best move and anything practically as good; a puzzle needs at most three of them and a clear drop to the next move
 
  const acc=r.all.filter(x=>va-val(x)<=OG.TIE || (va>=OG.WIN && val(x)>=OG.WIN)), rest=r.all.slice(acc.length); if(acc.length>3 || !rest.length || val(acc[acc.length-1])-val(rest[0])<OG.GAP) return null;
  const good=acc.map(x=>x.pv[0]);
  if(c.t==='ownPunish'){ if(va<0.3) return null; } else { if(good.includes(g.moves[c.k]) || va<-0.3) return null; }
  // the solution continues while your next move is clearly best too; a second move that is practically as good is accepted and ends the puzzle there
  const line=[good[0]], alts={}; let S=new State(fen); const alt=good.slice(1), altSan=alt.map(u=>sanish(S.p,u)); if(alt.length) alts[0]=alt; S.step(line[0]); let prev=va, tail=r.a.pv.slice(1);
  for(let i=0;i<OG.MORE;i++){ const o=await eng.eval(S.fen(),OG.N1*2); if(!o.a) break; const S2=S.clone().step(o.a.pv[0]); const q=await eng.eval(S2.fen(),OG.N2,4); if(!q.a||q.all.length<2) break;
    const qa=val(q.a); if(qa<prev-0.2) break;
    const a2=q.all.filter(x=>qa-val(x)<=OG.TIE || (qa>=OG.WIN && val(x)>=OG.WIN)), r2=q.all.slice(a2.length); if(a2.length>2 || !r2.length || val(a2[a2.length-1])-val(r2[0])<OG.GAP) break;
    line.push(o.a.pv[0], q.a.pv[0]); if(a2.length>1) alts[i+1]=a2.slice(1).map(x=>x.pv[0]); S=S2.step(q.a.pv[0]); prev=qa; tail=q.a.pv.slice(1); }
  const pre=c.at-1, fen0=g.fens[pre], moves=[g.moves[pre]].concat(line), type=(c.t!=='ownPunish' ? (va>=0.35?'ownMissed':'ownSave') : c.t);
  const pz={id:'g'+hash(fen0+' '+moves[0]+' '+moves[1]), fen:fen0, moves, theme:type, rating:(typeof plRating==='function'?plRating():1400), premove:true, set:OG.SET, src:'own', url:g.url||'',
    own:{t:type, played:g.sans[c.k], mv:Math.floor(c.k/2)+1, opp:g.opp, date:g.date, tc:g.tc||'', loss:Math.round(c.loss*100), ts:g.ts||0}}; if(alt.length){ pz.alt=alt; pz.own.also=altSan.join(', '); pz.own.best=sanish(new State(fen).p,good[0]); } if(Object.keys(alts).length) pz.alts=alts;
  // for the explanation after solving: values and lines as the engine saw them (c = centipawns, m = mate in; e1 from the solver's side, e0/e2 from yours)
  const sc=x=>x?(x.mate!=null?{m:x.mate}:{c:x.cp}):null, neg=v=>v?(v.m!=null?{m:-v.m}:{c:-v.c}):null; pz.own.e1=sc(r.a); pz.own.pv=tail.slice(0,6);
  if(type==='ownPunish'){ if(c.ea&&c.ea.a){ pz.own.e0=sc(c.ea.a); if(c.ea.a.pv[0]!==g.moves[c.k]) pz.own.bu=c.ea.a.pv[0]; } }
  else if(c.eb&&c.eb.a){ pz.own.e2=neg(sc(c.eb.a)); pz.own.ref=c.eb.a.pv.slice(0,3); }
  return pz; }

// ---------- fetching games ----------
const TC={std:{cc:['rapid','blitz'], li:'blitz,rapid,classical'}, rapid:{cc:['rapid'], li:'rapid,classical'}, blitz:{cc:['blitz'], li:'blitz'}, all:{cc:['rapid','blitz','bullet','daily'], li:'ultraBullet,bullet,blitz,rapid,classical,correspondence'}};
const okUrl=u=>/^https:\/\/[\w.\-\/]+$/.test(u||'')?u:'';
function toGame(pgn, user, extra){ const r=replay(pgn); if(r.skip||!r.moves||r.moves.length<12) return null; const h=r.hdr, u=String(user||'').toLowerCase();
  const color=String(h.White||'').toLowerCase()===u?'w':String(h.Black||'').toLowerCase()===u?'b':''; if(!color) return null;
  const url=okUrl((extra&&extra.url)||h.Link||(/^https:/.test(h.Site||'')?h.Site:''));
  return {fens:r.fens, moves:r.moves, sans:r.sans, color, url, id:url||('h'+hash(r.moves.join(''))), opp:clean(color==='w'?h.Black:h.White,24)||'?', date:clean((h.UTCDate||h.Date||'').replace(/\./g,'-'),10),
    tc:clean((extra&&extra.tc)||h.TimeControl,14), ts:(extra&&extra.ts)||Date.parse((h.UTCDate||h.Date||'').replace(/\./g,'-'))||0}; }
async function fetchChessCom(user, n, tc){ const base='https://api.chess.com/pub/player/'+encodeURIComponent(user.toLowerCase())+'/games/';
  const r=await fetch(base+'archives'); if(r.status===404) throw {code:'nouser'}; if(!r.ok) throw {code:'http', status:r.status};
  const arch=((await r.json()).archives||[]).filter(u=>/^https:\/\/api\.chess\.com\/pub\/player\/[^/]+\/games\/\d{4}\/\d{2}$/.test(u)); const want=new Set(TC[tc].cc), seen=own().seen, out=[]; let months=0;
  for(let i=arch.length-1;i>=0 && out.length<n && months<8;i--, months++){ const m=await fetch(arch[i]); if(!m.ok) continue; const gs=((await m.json()).games||[]).slice().reverse();
    for(const x of gs){ if(out.length>=n) break; if(x.rules!=='chess'||!want.has(x.time_class)||!x.pgn||seen[okUrl(x.url)]) continue; const g=toGame(x.pgn,user,{url:x.url,tc:x.time_class,ts:(x.end_time||0)*1000}); if(g) out.push(g); } }
  return out; }
async function fetchLichess(user, n, tc){ const want=Math.min(100,n+Object.keys(own().seen).length);
  const r=await fetch('https://lichess.org/api/games/user/'+encodeURIComponent(user)+'?max='+want+'&perfType='+TC[tc].li+'&moves=true&tags=true&clocks=false&evals=false&opening=false');
  if(r.status===404) throw {code:'nouser'}; if(!r.ok) throw {code:'http', status:r.status};
  const seen=own().seen, out=[]; for(const pgn of splitPGN(await r.text())){ if(out.length>=n) break; const g=toGame(pgn,user); if(g&&!seen[g.id]) out.push(g); } return out; }
function gamesFromPGN(text, user){ const parts=splitPGN(text); let u=String(user||'').trim();
  if(!u || !parts.some(p=>new RegExp('\\[(White|Black)\\s+"'+u.replace(/[^\w\-]/g,'')+'"\\]','i').test(p))){ const cnt={}; for(const p of parts) p.replace(/\[(?:White|Black)\s+"([^"]*)"\]/g,(_,v)=>{ cnt[v]=(cnt[v]||0)+1; }); u=(Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]||[''])[0]; }
  const seen=own().seen; return {user:u, games:parts.map(p=>toGame(p,u)).filter(g=>g&&!seen[g.id])}; }

// ---------- run ----------
let run=null;
function info(t){ const e=$('ogInfo'); if(e) e.textContent=t; }
function busy(on){ $('ogGo').disabled=on; $('ogPgnGo').disabled=on; $('ogStop').classList.toggle('hidden',!on); $('ogBarW').classList.toggle('hidden',!on); if(!on) $('ogBar').style.width='0%'; }
async function process(games){ if(run) return; if(!games.length){ info(T('Keine neuen Partien gefunden – alle passenden Partien sind schon ausgewertet.','No new games found – all matching games have already been analysed.')); return; }
  const ctl=run={stop:false}; busy(true); let lock=null; try{ lock=await navigator.wakeLock.request('screen'); }catch(e){}
  const eng=new Engine(); let found=0, done=0; const kinds={ownMissed:0, ownSave:0, ownPunish:0};
  try{ info(T('Lade die Schach-Engine …','Loading the chess engine …'));
    try{ await eng.start(); }catch(e){ info(T('Die Schach-Engine konnte nicht gestartet werden. Lade die Seite neu und versuche es noch einmal.','The chess engine could not be started. Reload the page and try again.')); return; }
    for(const g of games){ if(ctl.stop) break;
      const res=await analyse(g, eng, ctl, (i,n)=>{ $('ogBar').style.width=(100*(done+i/n)/games.length).toFixed(1)+'%';
        info(T('Partie ','Game ')+(done+1)+'/'+games.length+T(' gegen ',' vs ')+g.opp+' · '+T('Stellung ','position ')+i+'/'+n+' · '+found+T(' Puzzles bisher',' puzzles so far')); });
      if(res===null) break; const ids=new Set(puzzles.map(p=>p.id));
      for(const p of res) if(!ids.has(p.id)){ puzzles.push(p); ids.add(p.id); found++; kinds[p.theme]++; }
      const o=own(); o.seen[g.id]=1; o.games=(o.games||0)+1; done++; savePuzzles(); saveProg(); }
    { const o=own(), k=Object.keys(o.seen); if(k.length>1500){ for(const x of k.slice(0,k.length-1500)) delete o.seen[x]; saveProg(); } }
    $('ogBar').style.width='100%';
    info((ctl.stop?T('Angehalten: ','Stopped: '):'')+done+T(done===1?' Partie ausgewertet · ':' Partien ausgewertet · ',done===1?' game analysed · ':' games analysed · ')+found+T(' neue Puzzles',' new puzzles')
      +(found?' ('+T('eigene Fehler: ','my blunders: ')+kinds.ownPunish+T(', verpasste Chancen: ',', missed chances: ')+kinds.ownMissed+T(', einzige Züge: ',', only moves: ')+kinds.ownSave+')':'')
      +((found||ctl.stop||!done)?'':T(' – keine klaren Fehler mit eindeutig bestem Zug gefunden.',' – no clear mistakes with a single best move found.')));
    panelSync(); if(typeof renderSets==='function') renderSets(); renderHud(); if($('mode').value==='own' && !cur) load(pick());
  } finally { eng.stop(); run=null; busy(false); try{ lock&&lock.release(); }catch(e){} } }
async function sync(){ if(run) return; const site=$('ogSite').value, user=$('ogUser').value.trim(), n=+$('ogN').value||10, tc=$('ogTc').value;
  if(!/^[\w\-]{2,30}$/.test(user)){ info(T('Bitte gib deinen Benutzernamen ein.','Please enter your username.')); return; }
  const o=own(); o.user=user; o.site=site; o.n=n; o.tc=tc; saveProg(); $('ogGo').disabled=true; info(T('Lade deine Partien …','Fetching your games …')); let games;
  try{ games=await (site==='lichess'?fetchLichess:fetchChessCom)(user,n,tc); }
  catch(e){ $('ogGo').disabled=false; const name=site==='lichess'?'Lichess':'Chess.com';
    info(e&&e.code==='nouser' ? T('Diesen Benutzernamen gibt es bei '+name+' nicht.','There is no '+name+' player with this username.')
      : e&&e.code==='http' ? name+T(' antwortet gerade nicht (Fehler ',' is not answering right now (error ')+e.status+T('). Versuche es später noch einmal.','). Try again later.')
      : (window.claude ? T('In dieser Vorschau ist der Abruf von '+name+' gesperrt – auf der Website funktioniert er. Hier kannst du unten Partien als PGN einfügen.','This preview is not allowed to reach '+name+' – on the website it works. Here you can paste games as PGN below.')
        : T(name+' ist nicht erreichbar. Prüfe deine Verbindung oder füge unten Partien als PGN ein.',name+' could not be reached. Check your connection, or paste games as PGN below.'))); return; }
  $('ogGo').disabled=false; await process(games); }
async function syncPGN(){ if(run) return; const text=$('ogPgn').value; if(!/\[\w+\s+"/.test(text)){ info(T('Füge zuerst Partien im PGN-Format ein.','Paste games in PGN format first.')); return; }
  const r=gamesFromPGN(text, $('ogUser').value); if(r.user && !$('ogUser').value.trim()) $('ogUser').value=r.user;
  if(!r.games.length && !splitPGN(text).length){ info(T('Keine lesbaren Partien gefunden.','No readable games found.')); return; } await process(r.games.slice(0,60)); }

// ---------- the pile ----------
function ownList(){ return puzzles.filter(p=>p.src==='own'); }
function ownOpen(){ const st=own().st; return ownList().filter(p=>!(st[p.id]&&st[p.id].done)); }
function ownOrder(list){ const st=own().st; return list.map(p=>{ const s=st[p.id]; return [s?1:0, s?(s.ok||0):0, s?-(p.own&&p.own.ts||0):-(p.own&&p.own.ts||0), Math.random(), p]; })
  .sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]||a[3]-b[3]).map(x=>x[4]); }
function ownTodo(){ const st=own().st, td=today(); return ownOpen().filter(p=>!(st[p.id]&&st[p.id].okDay===td)); }
function ownDone(){ const st=own().st; return ownList().filter(p=>st[p.id]&&st[p.id].done); }
const doneSeen=new Set();
function ownPickDone(){ const all=ownDone(); if(!all.length){ queueKind=T('Gelöste Fehler','Solved mistakes')+' · '+T('leer','empty'); return null; }
  let l=all.filter(p=>!doneSeen.has(p.id)&&(!cur||p.id!==cur.id)); if(!l.length){ doneSeen.clear(); l=all.filter(p=>!cur||p.id!==cur.id); if(!l.length) l=all; }   // each one once before any repeats
  const p=l[Math.floor(Math.random()*l.length)]; doneSeen.add(p.id); queueKind=T('Gelöste Fehler','Solved mistakes')+' · '+all.length; return p; }
function ownPick(){ if(own().view==='done') return ownPickDone(); const all=ownList(), todo=ownTodo(); if(!todo.length){ queueKind=T('Meine Partien','My games')+' · '+(all.length?(ownOpen().length?T('für heute erledigt','done for today'):T('alles gelöst','everything solved')):T('leer','empty')); return null; }
  let top=ownOrder(todo).slice(0,4); const q=top.filter(p=>!cur||p.id!==cur.id); if(q.length) top=q; queueKind=T('Meine Partien','My games')+' · '+todo.length+T(' offen heute',' open today'); return top[Math.floor(Math.random()*top.length)]; }
function ownMix(){ if(!own().mix || mini || prog.mtDue) return null; const ids=new Set(ownList().map(p=>p.id)); if(!ids.size) return null;
  const ev=prog.events||[]; let c=0; for(let i=ev.length-1;i>=0 && c<OG.EVERY-1;i--){ const e=ev[i]; if(e.mode!=='arts') continue; if(ids.has(e.id)) return null; c++; } if(c<OG.EVERY-1) return null;
  const todo=ownTodo().filter(p=>!cur||p.id!==cur.id); if(!todo.length) return null; const top=ownOrder(todo).slice(0,3); queueKind=T('♟ Aus deiner eigenen Partie','♟ From your own game'); return top[Math.floor(Math.random()*top.length)]; }
function ownResult(o){ const st=own().st, s=st[cur.id]||(st[cur.id]={n:0,ok:0,okDay:''}); const good=!!o.ok&&!o.hint&&!o.reveal&&!o.skip; s.n++; s.last=today(); if(s.first===undefined) s.first=good?1:0;
  if(!good){ s.ok=0; s.okDay=''; if(s.done){ s.done=false; toast(T('Zurück zu den offenen Fehlern','Back to the open mistakes')); } } else if(s.done){ s.rev=(s.rev||0)+1; } else if(s.okDay!==today()){ s.ok++; s.okDay=today(); if(s.ok>=OG.NEED) s.done=true; } saveProg(); }
function ownLine(p){ const o=p.own||{}, s=own().st[p.id]||{ok:0};
  const what=o.t==='ownPunish' ? T('Dein Zug '+o.played+' hat das erlaubt','Your move '+o.played+' allowed this') : T('In der Partie hast du '+o.played+' gespielt','In the game you played '+o.played);
  return what+(o.also?' · '+(ownAlt?T('auch richtig: ','also correct: ')+[o.best].concat(o.also.split(', ')).filter(x=>x).join(', '):T('auch richtig: ','also correct: ')+o.also):'')+' · '+(s.done?T('gelöst ✓ – liegt auf dem Stapel der gelösten Fehler','solved ✓ – now on the pile of solved mistakes'):T('sauber gelöst ','solved cleanly ')+(s.ok||0)+'/'+OG.NEED+T(' (an verschiedenen Tagen)',' (on different days)')); }

let ownAlt=false;
// ---------- the explanation after solving: what happened in the game, the better line, and what it wins ----------
const PN={p:['Bauer','pawn'],n:['Springer','knight'],b:['Läufer','bishop'],r:['Turm','rook'],q:['Dame','queen'],k:['König','king']}, PV={p:1,n:3,b:3,r:5,q:9,k:0}, EN=(typeof LG!=='undefined'&&LG==='en');
const pNom=t=>EN?'The '+PN[t][1]:(t==='q'?'Die ':'Der ')+PN[t][0], pAcc=t=>EN?'the '+PN[t][1]:(t==='q'?'die Dame':t==='p'?'den Bauern':'den '+PN[t][0]);
const pWon=t=>EN?(t==='q'?'the queen':'a '+PN[t][1]):(t==='q'?'die Dame':t==='p'?'einen Bauern':'einen '+PN[t][0]);
const pList=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+T(' und ',' and ')+a[a.length-1];
const PL={p:['Bauern','pawns'],n:['Springer','knights'],b:['Läufer','bishops'],r:['Türme','rooks'],q:['Damen','queens']}, NUM=[['',''],['',''],['zwei','two'],['drei','three'],['vier','four']];
function pGroup(ts){ const out=[], seen={}; for(const t of ts){ if(seen[t]) continue; seen[t]=1; const n=ts.filter(x=>x===t).length; out.push(n>1&&n<5?NUM[n][EN?1:0]+' '+PL[t][EN?1:0]:pWon(t)); } return out; }
function legalU(p,u){ if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u||'')) return false; const f=sqIdx(u.slice(0,2)), c=p.b[f]; return !!c && isWhite(c)===(p.turn==='w') && legalTargets(p,f).includes(sqIdx(u.slice(2,4))); }
function mvKind(p,u){ const from=sqIdx(u.slice(0,2)), to=sqIdx(u.slice(2,4)), pc=(p.b[from]||'p').toLowerCase(), ep=pc==='p'&&(from-to)%8!==0&&!p.b[to], cap=p.b[to]?p.b[to].toLowerCase():ep?'p':'';
  const np=applyMove(p,u), w=np.turn==='w', k=kingSq(np.b,w), check=k>=0&&attacked(np.b,k,!w); let any=false; if(check) for(let i=0;i<64&&!any;i++){ const c=np.b[i]; if(c&&isWhite(c)===w&&legalTargets(np,i).length) any=true; }
  let hits=[]; try{ const me=p.turn==='w', v=Object.assign({},np,{turn:p.turn, ep:null}), mv=u[4]?'q':pc;                       // what the moved piece attacks from its new square
    for(const t of legalTargets(v,to)){ const c=np.b[t]; if(c&&isWhite(c)!==me&&c.toLowerCase()!=='k') hits.push(c.toLowerCase()); }
    hits=hits.filter(t=>PV[t]>PV[mv]).concat(hits.filter(t=>PV[t]<=PV[mv]&&PV[t]>=3)); if(!(hits.some(t=>PV[t]>PV[mv]) || hits.length+(check?1:0)>=2)) hits=[]; }catch(e){ hits=[]; }
  return {pc, cap, check, mate:check&&!any, promo:u[4]||'', castle:pc==='k'&&Math.abs(from-to)===2, sq:u.slice(2,4), hits:hits.slice(0,3)}; }
function mvText(p,u){ const k=mvKind(p,u); let t=k.castle?T('Rochade','Castling'):k.cap?pNom(k.pc)+T(' schlägt ',' takes ')+pAcc(k.cap)+T(' auf ',' on ')+k.sq:pNom(k.pc)+T(' zieht nach ',' moves to ')+k.sq;
  if(k.promo) t+=T(' und wird zur Dame',' and becomes a queen'); if(k.mate) return t+T(' und setzt matt.',' with checkmate.');
  const more=[]; if(k.check) more.push(T('gibt Schach','gives check')); if(k.hits.length) more.push(T('greift ','attacks ')+pList(k.hits.map(pAcc))+T(' an',''));
  return t+(more.length?T(' und ',' and ')+more.join(T(' und ',' and ')):'')+'.'; }
function sanLine(S0,us,max){ const S=S0.clone(), out=[]; let first=true; for(const u of us.slice(0,max||8)){ if(!legalU(S.p,u)) break; const w=S.p.turn==='w'; out.push((w?S.full+'.':first?S.full+'…':'')+sanish(S.p,u)); S.step(u); first=false; } return out.join(' '); }
function matNet(S0,us,min){ const S=S0.clone(), got=[], lost=[]; let promo=0, mate=false, mine=true, n=0;       // counts captures along the line and stops at the first quiet moment after the solution
  for(let i=0;i<us.length;i++){ const u=us[i]; if(!legalU(S.p,u)) break; const k=mvKind(S.p,u); if(i>=min && !k.cap && !k.promo && !k.mate) break; if(k.cap) (mine?got:lost).push(k.cap); if(k.promo&&mine) promo++; if(k.mate){ mate=mine; n=i+1; S.step(u); break; } S.step(u); mine=!mine; n=i+1; }
  return {got, lost, mate, net:got.reduce((a,t)=>a+PV[t],0)-lost.reduce((a,t)=>a+PV[t],0)+8*promo, promo}; }
function evalTxt(v){ if(!v) return ''; if(v.m!=null) return v.m>0?T('du setzt in '+v.m+' matt','you mate in '+v.m):T('du wirst in '+(-v.m)+' matt gesetzt','you are mated in '+(-v.m));
  const x=v.c/100, a=Math.abs(x), num=' ('+(x>0?'+':x<0?'−':'')+a.toFixed(1).replace('.',EN?'.':',')+')';
  return (a<0.3?T('ausgeglichen','equal'):(a<1?T('etwas besser','slightly better'):a<3?T('klar besser','clearly better'):T('gewonnen','winning'))+(x>0?T(' für dich',' for you'):T(' für deinen Gegner',' for your opponent')))+num; }
function matTxt(m,mine,v){ if(m.mate) return T('Das ist Matt.','That is checkmate.');
  if(v&&v.m!=null) return v.m>0===mine?T('Am Ende steht ein Matt.','It ends in checkmate.'):'';
  const adv=v?(mine?v.c:-v.c)/100:null; if(m.net<1 || (adv!=null && adv>m.net+2.5)) return (adv!=null&&adv>=1.5)?T('In dieser Zugfolge ist der Vorteil noch nicht ganz in Material umgesetzt; die Bewertung zeigt, wie groß er ist.','In this line the advantage is not fully cashed in yet; the evaluation shows how big it is.'):'';
  const got=m.got.slice(), lost=m.lost.slice(); for(let i=got.length-1;i>=0;i--){ const j=lost.indexOf(got[i]); if(j>=0){ lost.splice(j,1); got.splice(i,1); } }
  const byVal=(a,b)=>PV[b]-PV[a]; got.sort(byVal); lost.sort(byVal); m={got, lost, promo:m.promo, net:m.net}; if(!got.length&&!m.promo) return '';
  const what=(m.promo?[T('eine neue Dame','a new queen')]:[]).concat(pGroup(m.got));
  return (mine?T('Du gewinnst ','You win '):T('Dein Gegner gewinnt ','Your opponent wins '))+pList(what)+(m.lost.length?T(' für ',' for ')+pList(pGroup(m.lost)):'')+T(' (Bilanz +',' (balance +')+m.net+').'; }
function ownWhy(p){ try{ const o=p.own; if(!o) return ''; const S0=new State(p.fen); if(!legalU(S0.p,p.moves[0])) return ''; const P=S0.clone().step(p.moves[0]);
    const sol=p.moves.slice(1), punish=o.t==='ownPunish', full=sol.concat(o.pv||[]), neg=v=>v?(v.m!=null?{m:-v.m}:{c:-v.c}):null, mine=punish?neg(o.e1):o.e1, m=matNet(P,full,sol.length), B=x=>'<b>'+esc(x)+'</b>';
    const num=(S,u)=>(S.p.turn==='w'?S.full+'.':S.full+'…')+sanish(S.p,u); let h='<h3>'+T('Was hier passiert ist','What happened here')+'</h3>';
    if(punish){
      h+='<p>'+T('In der Partie hast du ','In the game you played ')+B(num(S0,p.moves[0]))+T(' gespielt. Das war der Fehler','. That was the mistake')+((o.e0&&mine)?T(': vorher ',': before it ')+esc(evalTxt(o.e0))+T(', danach ',', after it ')+esc(evalTxt(mine)):'')+'.</p>';
      h+='<p>'+B(T('Die Bestrafung: ','The punishment: '))+esc(sanLine(P,full,10))+'. '+esc(mvText(P.p,sol[0]))+' '+esc(matTxt(m,false,mine))+'</p>';
      if(o.bu&&legalU(S0.p,o.bu)) h+='<p>'+T('Besser wäre ','Better was ')+B(num(S0,o.bu))+T(' gewesen.','.')+'</p>';
    } else {
      let ref=''; const pu=sanToUci(P.p,o.played); if(pu&&legalU(P.p,pu)&&o.ref&&o.ref.length){ const l=sanLine(P.clone().step(pu),o.ref,3); if(l) ref=T(' Darauf folgt ',' That allows ')+esc(l)+(o.e2?' – '+esc(evalTxt(o.e2)):'')+'.'; }
      h+='<p>'+T('In der Partie hast du ','In the game you played ')+B((pu?num(P,pu):o.played))+T(' gespielt.','.')+ref+'</p>';
      h+='<p>'+B(T(o.t==='ownSave'?'Der einzige Zug: ':'Besser: ',o.t==='ownSave'?'The only move: ':'Better: '))+esc(sanLine(P,full,10))+(mine?' – '+esc(evalTxt(mine)):'')+'. '+esc(mvText(P.p,sol[0]))+' '+esc(matTxt(m,true,mine))+'</p>'; }
    return h; }catch(e){ return ''; } }
function whyShow(p){ let el=$('ownWhy'); if(!el){ const sub=$('sub'); if(!sub) return; (sub.closest('.status')||sub).insertAdjacentHTML('afterend','<div id="ownWhy" class="hidden"></div>'); el=$('ownWhy');
    const css=document.createElement('style'); css.textContent='#ownWhy{margin-top:10px;padding:8px 10px;border-left:3px solid #7df9ff;background:#ffffff0d;border-radius:0 8px 8px 0;font-size:13.5px;line-height:1.45;text-align:left}#ownWhy h3{margin:0 0 4px;font-size:13px;opacity:.75;font-weight:600}#ownWhy p{margin:0 0 6px}#ownWhy p:last-child{margin:0}'; document.head.appendChild(css); }
  const h=p?ownWhy(p):''; el.innerHTML=h; el.classList.toggle('hidden',!h); }
// ---------- hooks into the trainer ----------
{ const f=filtered; filtered=function(){ return f().filter(p=>p.src!=='own'); }; }                 // own-game positions stay out of the other piles and filters
{ const f=pick; pick=function(){ return $('mode').value==='own' ? ownPick() : f(); }; }
{ const f=artsPick; artsPick=function(){ return ownMix() || f(); }; }
{ const f=addMiss; addMiss=function(id){ const p=puzzles.find(x=>x.id===id); if(p&&p.src==='own') return; f(id); }; }
{ const f=logEvent; logEvent=function(o){ f(o); if(cur&&cur.src==='own') ownResult(o); }; }
{ const f=announce; announce=function(){ f(); if(!cur||cur.src!=='own'||!cur.own||ply>firstUserPly) return; const o=cur.own, head=T('Deine Partie gegen ','Your game vs ')+o.opp+T(', Zug ',', move ')+o.mv+': ';
    $('sub').textContent=head+(o.t==='ownPunish'?T('Du hast '+o.played+' gespielt. Wie wird das bestraft?','you played '+o.played+'. How is that punished?'):o.t==='ownSave'?T('Nur ein Zug hält die Stellung – du hast ihn nicht gefunden.','only one move holds the position – you did not find it.'):T('Hier war mehr drin als dein Zug.','there was something better than your move.')); }; }
{ const f=tryMove; tryMove=function(uci){ if(cur&&cur.src==='own'&&ply<line.length&&(ply-firstUserPly)%2===0){ const i=(ply-firstUserPly)/2, l=cur.alts?cur.alts[i]:(i===0&&line.length-1===ply?cur.alt:null);
      const u=l&&uci!==line[ply]&&uci+'q'!==line[ply]&&l.find(a=>a===uci||a===uci+'q'); if(u){ line.length=ply+1; line[ply]=u; if(i===0) ownAlt=true; } } return f(uci); }; }
{ const f=finish; finish=function(){ const mine=cur&&cur.src==='own', m=$('mode').value; if(!mine) return f();
    const ag=settings.autoGrade, d=today(), nw=(prog.days[d]||{}).new; settings.autoGrade='auto'; try{ f(); } finally { settings.autoGrade=ag; }
    if(prog.days[d] && m==='own') prog.days[d].new=nw||0;                         // not a "new card" of the spaced-repetition mode
    $('sub').textContent=ownLine(cur); whyShow(cur); saveProg(); renderHud(); }; }
{ const f=finishAfterReveal; finishAfterReveal=function(){ f(); if(cur&&cur.src==='own'){ $('sub').textContent=ownLine(cur); whyShow(cur); renderHud(); } }; }
{ const f=load; load=function(p){ ownAlt=false; whyShow(null); f(p); const m=$('mode').value;
    if(!p && m==='own' && own().view==='done'){ setMsg(T('Noch keine gelösten Fehler','No solved mistakes yet'), T('Sobald du einen Fehler aus deinen Partien oft genug sauber gelöst hast, landet er auf diesem Stapel und du kannst ihn hier wiederholen.','As soon as you have solved a mistake from your games cleanly often enough, it lands on this pile and you can repeat it here.')); }
    else if(!p && m==='own'){ const n=ownList().length; setMsg(n?(ownOpen().length?T('Meine Partien: für heute erledigt ✓','My games: done for today ✓'):T('Alle Fehler gelöst 🎉','All mistakes solved 🎉')):T('Noch keine Partien ausgewertet','No games analysed yet'),
        n?(ownOpen().length?T('Die offenen Stellungen kommen morgen wieder. Oder werte neue Partien aus.','The open positions return tomorrow. Or analyse new games.'):T('Werte neue Partien aus, um Nachschub zu bekommen.','Analyse new games to get more.')):T('Im Reiter „Puzzles“ unter „Meine Partien“ holst du deine Partien und machst aus deinen Fehlern Puzzles.','In the Puzzles tab, under "My games", fetch your games and turn your mistakes into puzzles.')); }
    if(p && p.src==='own' && p.own){ const o=p.own, lab=T('Partie gegen ','Game vs ')+esc(o.opp);
      $('meta').innerHTML='<span>'+esc(queueKind)+'</span><span>'+(okUrl(p.url)?'<a href="'+p.url+'" style="color:var(--muted)">'+lab+'</a>':lab)+(o.date?' · '+esc(o.date):'')+' · '+esc(motifName(p.theme))+'</span>'; } }; }
if(typeof loadResume==='function'){ const f=loadResume; loadResume=function(p,r){ whyShow(null); return f(p,r); }; }
{ const f=renderHud; renderHud=function(){ f(); const on=$('mode').value==='own', h=$('ownHud'); if(!h) return; h.classList.toggle('hidden',!on); if(!on) return;
    const all=ownList(), open=ownOpen(), todo=ownTodo(), dn=all.length-open.length, done=own().view==='done';
    if($('ownVOpen')){ $('ownVOpen').textContent=T('Offene Fehler','Open mistakes')+' ('+open.length+')'; $('ownVDone').textContent=T('Gelöste Fehler','Solved mistakes')+' ('+dn+')'; $('ownVOpen').classList.toggle('p',!done); $('ownVDone').classList.toggle('p',done); }
    $('ownInfo').textContent=done ? dn+T(' gelöste Stellungen aus deinen Partien, zum Wiederholen. Jede kommt einmal dran, bevor sich etwas wiederholt. Ein Fehler legt die Stellung zurück zu den offenen.',' solved positions from your games, to repeat. Each one comes up once before anything repeats. A mistake puts the position back with the open ones.')
      : all.length ? open.length+T(' offene Stellungen aus deinen Partien',' open positions from your games')+' · '+todo.length+T(' heute dran',' due today')+' · '+dn+T(' gelöst',' solved')+T(' – nach ',' – after ')+OG.NEED+T(' sauberen Lösungen an verschiedenen Tagen wandert eine Stellung auf den Stapel der gelösten Fehler; ein Fehler setzt auf 0.',' clean solves on different days a position moves to the solved pile; a mistake resets to 0.')
      : T('Hier trainierst du die Stellungen, in denen du in deinen eigenen Partien danebengegriffen hast.','Here you train the positions where you went wrong in your own games.'); }; }
{ const f=modeNote; modeNote=function(){ f(); if($('mode').value==='own') $('modeNote').textContent=T('Stellungen aus deinen eigenen Partien, von einer Schach-Engine auf deinem Gerät gefunden. Drei Arten: verpasste Chance (es gab einen klar besten Zug), einziger Zug (nur einer hielt die Stellung) und eigener Fehler (du siehst die Stellung nach deinem Fehlzug von der anderen Seite und suchst die Bestrafung). Wo die Fortsetzung eindeutig ist, geht die Lösung über mehrere Züge. Nach dem Lösen steht unter dem Brett, was in der Partie geschah, welche Zugfolge besser war und was sie einbringt. Nach '+OG.NEED+' sauberen Lösungen ohne Tipp an verschiedenen Tagen wandert eine Stellung auf den Stapel der gelösten Fehler; dort kannst du sie jederzeit wiederholen, und ein Fehler legt sie zurück zu den offenen. Im Adaptiv-Modus kommt etwa jedes '+OG.EVERY+'. Puzzle aus diesem Stapel (abschaltbar im Reiter „Puzzles“). Diese Puzzles ändern dein Puzzle-Rating nicht.',
      'Positions from your own games, found by a chess engine on your device. Three kinds: missed chance (there was one clearly best move), only move (just one move held the position) and my blunder (you see the position after your mistake from the other side and look for the punishment). Where the continuation is clear, the solution runs over several moves. After solving, a note below the board says what happened in the game, which line was better and what it wins. After '+OG.NEED+' clean solves without a hint on different days a position moves to the pile of solved mistakes; you can repeat it there at any time, and a mistake puts it back with the open ones. In Adaptive mode about every '+OG.EVERY+'th puzzle comes from this pile (you can switch that off in the Puzzles tab). These puzzles do not change your puzzle rating.'); }; }
{ const f=renderStats; renderStats=function(){ f(); const el=$('ownStats'); if(!el) return; const all=ownList(), st=own().st; if(!all.length){ el.innerHTML='<div><span>'+T('Noch keine Partien ausgewertet','No games analysed yet')+'</span><span>–</span></div>'; return; }
    const rows=['ownPunish','ownMissed','ownSave'].map(t=>{ const l=all.filter(p=>p.theme===t), tried=l.filter(p=>st[p.id]&&st[p.id].first!==undefined), ok=tried.filter(p=>st[p.id].first===1).length;
      return '<div><span>'+esc(motifName(t))+'</span><span>'+l.length+' · '+l.filter(p=>st[p.id]&&st[p.id].done).length+T(' gelöst',' solved')+(tried.length?' · '+Math.round(100*ok/tried.length)+T(' % beim ersten Versuch',' % at the first attempt'):'')+'</span></div>'; }).join('');
    el.innerHTML='<div><span>'+T('Ausgewertete Partien','Games analysed')+'</span><span>'+(own().games||0)+' · '+all.length+' Puzzles · '+(all.length/Math.max(1,own().games||1)).toFixed(1)+T(' pro Partie',' per game')+'</span></div>'+rows; }; }
if(typeof aiExport==='function'){ const f=aiExport; aiExport=function(full){ return f(full).replace('\n- "moves" =','\n- Mode own = "My games": positions from the player\'s own games where an engine found a clear mistake. Themes ownMissed = a clearly best move was missed, ownSave = the only holding move was missed, ownPunish = the player\'s own blunder, to be refuted from the opponent\'s side. These are the most direct evidence of what costs the player points in real games.\n- "moves" ='); }; }
if(typeof MOTIF!=='undefined'){ MOTIF.ownMissed=['Verpasste Chance','Missed chance']; MOTIF.ownSave=['Einziger Zug','Only move']; MOTIF.ownPunish=['Eigener Fehler','My blunder']; }

// ---------- interface ----------
function panelSync(){ const n=ownList().length; $('ogTrain').classList.toggle('hidden',!n); $('ogClear').classList.toggle('hidden',!n); $('ogCount').textContent=n?n+T(' Puzzles aus ',' puzzles from ')+(own().games||0)+T(' Partien · ',' games · ')+ownOpen().length+T(' offen',' open'):''; }
function goTab(t){ const b=document.querySelector('.tabs button[data-tab="'+t+'"]'); if(b) b.click(); }
function build_ui(){ const sets=$('tab-sets'); if(!sets||$('ownPanel')) return; const o=own();
  sets.insertAdjacentHTML('afterbegin','<div class="panel" id="ownPanel" style="margin-bottom:10px"><h2>♟ '+T('Meine Partien','My games')+' <span class="note" id="ogCount"></span></h2>'
    +'<p class="note">'+T('Holt deine letzten Partien, prüft jeden deiner Züge mit einer Schach-Engine und macht aus deinen echten Fehlern Puzzles. Die Auswertung läuft auf deinem Gerät und dauert etwa eine halbe Minute pro Partie; lass die Seite so lange offen.','Fetches your recent games, checks every move of yours with a chess engine and turns your real mistakes into puzzles. The analysis runs on your device and takes about half a minute per game; keep the page open meanwhile.')+'</p>'
    +'<div class="row" style="margin-top:0"><select id="ogSite" style="flex:1" aria-label="'+T('Plattform','Site')+'"><option value="chesscom">Chess.com</option><option value="lichess">Lichess</option></select>'
    +'<input type="text" id="ogUser" style="flex:2" placeholder="'+T('Benutzername','Username')+'" aria-label="'+T('Benutzername','Username')+'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30"></div>'
    +'<div class="row"><select id="ogN" style="flex:1" aria-label="'+T('Anzahl Partien','Number of games')+'">'+[5,10,20,40].map(n=>'<option value="'+n+'">'+T('letzte '+n+' Partien','last '+n+' games')+'</option>').join('')+'</select>'
    +'<select id="ogTc" style="flex:1" aria-label="'+T('Bedenkzeit','Time control')+'"><option value="std">'+T('Rapid + Blitz','Rapid + blitz')+'</option><option value="rapid">'+T('nur Rapid','Rapid only')+'</option><option value="blitz">'+T('nur Blitz','Blitz only')+'</option><option value="all">'+T('alle (auch Bullet)','all (bullet too)')+'</option></select></div>'
    +'<div class="row"><button class="b p" id="ogGo">'+T('Meine Fehler finden','Find my mistakes')+'</button><button class="b hidden" id="ogStop">'+T('Anhalten','Stop')+'</button><button class="b hidden" id="ogTrain">'+T('Jetzt trainieren →','Train them now →')+'</button></div>'
    +'<div class="bar hidden" id="ogBarW"><i id="ogBar" style="width:0%"></i></div><div class="note" id="ogInfo" role="status"></div>'
    +'<label style="font-size:13px;display:flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="ogMix"> '+T('Im Adaptiv-Modus etwa jedes '+OG.EVERY+'. Puzzle aus meinen Partien nehmen','In Adaptive mode, take about every '+OG.EVERY+'th puzzle from my games')+'</label>'
    +'<details style="margin-top:10px"><summary class="note" style="cursor:pointer">'+T('… oder Partien als PGN einfügen','… or paste games as PGN')+'</summary>'
    +'<p class="note">'+T('Für heruntergeladene Partien. Der Benutzername oben sagt, welche Seite du bist; bleibt er leer, nehme ich den Namen, der am häufigsten vorkommt.','For downloaded games. The username above says which side is you; if it is empty, the name that appears most often is used.')+'</p>'
    +'<input type="file" id="ogFile" accept=".pgn,.txt" style="margin-top:4px"><textarea id="ogPgn" style="margin-top:8px" placeholder="[Event &quot;…&quot;] …"></textarea><div class="row"><button class="b" id="ogPgnGo">'+T('Eingefügte Partien auswerten','Analyse pasted games')+'</button></div></details>'
    +'<div class="row"><button class="b hidden" id="ogClear" style="color:var(--bad)">'+T('Alle Puzzles aus meinen Partien löschen','Delete all puzzles from my games')+'</button></div></div>');
  $('ogSite').value=o.site==='lichess'?'lichess':'chesscom'; $('ogUser').value=o.user||''; $('ogN').value=String([5,10,20,40].includes(o.n)?o.n:10); $('ogTc').value=TC[o.tc]?o.tc:'std'; $('ogMix').checked=!!o.mix;
  $('ogGo').onclick=sync; $('ogPgnGo').onclick=syncPGN; $('ogStop').onclick=()=>{ if(run){ run.stop=true; info(T('Halte an …','Stopping …')); } };
  $('ogMix').onchange=()=>{ own().mix=$('ogMix').checked; saveProg(); };
  $('ogFile').onchange=e=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ $('ogPgn').value=String(r.result).slice(0,3000000); }; r.readAsText(f); };
  $('ogTrain').onclick=()=>{ $('mode').value='own'; $('mode').onchange(); goTab('train'); window.scrollTo({top:0}); };
  $('ogClear').onclick=()=>{ const b=$('ogClear'); if(!b.dataset.c){ b.dataset.c='1'; b.textContent=T('Wirklich löschen? (nochmal tippen)','Really delete? (tap again)'); setTimeout(()=>{ delete b.dataset.c; b.textContent=T('Alle Puzzles aus meinen Partien löschen','Delete all puzzles from my games'); },3000); return; }
    delete b.dataset.c; const was=cur&&cur.src==='own'; puzzles=puzzles.filter(p=>p.src!=='own'); const o=own(); o.seen={}; o.st={}; o.games=0; savePuzzles(); saveProg(); panelSync(); renderSets(); info(T('Gelöscht.','Deleted.')); if(was||$('mode').value==='own') load(pick()); };
  const hud=$('missHud'); if(hud) hud.insertAdjacentHTML('afterend','<div class="hud hidden" id="ownHud"><div class="row" style="margin-top:0"><button class="b" id="ownVOpen"></button><button class="b" id="ownVDone"></button></div><div class="note" id="ownInfo" style="margin-top:8px"></div><div class="row"><button class="b" id="ownGo">'+T('Partien auswerten','Analyse games')+'</button></div></div>');
  const view=v=>{ const o=own(); if((o.view||'open')===v) return; o.view=v; saveProg(); prog.resume=null; renderHud(); load(pick()); };
  if($('ownVOpen')){ $('ownVOpen').onclick=()=>view('open'); $('ownVDone').onclick=()=>view('done'); }
  if($('ownGo')) $('ownGo').onclick=()=>{ goTab('sets'); const p=$('ownPanel'); if(p) p.scrollIntoView({block:'start'}); };
  const grid=document.querySelector('#tab-stats .stats'); if(grid) grid.insertAdjacentHTML('afterend','<h2 style="margin-top:14px">♟ '+T('Meine Partien','My games')+'</h2><div class="list" id="ownStats"></div>');
  panelSync(); }
build_ui(); modeNote(); renderHud();
if(settings.mode==='own' && $('mode').value!=='own' && [...$('mode').options].some(x=>x.value==='own')) $('mode').value='own';
if($('mode').value==='own'){ modeNote(); renderHud(); if(!cur || cur.src!=='own'){ if(typeof resumeOrPick==='function' && prog.resume && prog.resume.mode==='own') resumeOrPick(); else load(pick()); } }
window.__og={replay, splitPGN, toGame, gamesFromPGN, State, OG, own, ownList, ownWhy};   // for tests
})();
