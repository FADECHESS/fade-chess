/* Fade Chess – opening lines: replay your repertoire move by move until it sits.
   Copyright (c) 2026 Bernd Marquardt. All rights reserved.
   A line is a fixed sequence of moves. The trainer plays the opponent's moves, you play your own. The first run of a new
   line shows the moves; from then on you play from memory. A line "sits" after clean runs on NEED different days; then it
   comes back for a review after 7, 21 and 60 days. A mistake or a hint resets the line and brings it back after a few
   others. New lines come in repertoire order, at most NEW_DAY a day and only while fewer than WIP are in rotation.
   "Free practice" plays all lines in order without scoring. */
(function(){
if(typeof puzzles==='undefined' || typeof prog==='undefined' || typeof pick!=='function' || typeof load!=='function') return;
if(typeof LEVELS!=='undefined' && !LEVELS) return;
const T=(de,en)=>tr(de,en), L=LG==='en'?1:0, M='lines';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LN={NEED:3, GAP:2, NEW_DAY:4, WIP:8, REVIEW:[7,21,60]};
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
// repertoires: side = the side you play; m = moves from the starting position (UCI), s = the same in notation
const REPS=[
 {key:'scandi', side:'b', n:['Skandinavisch (Schwarz)','Scandinavian (Black)'], lines:[
  {"id":"sc01","n":["Vorstoß 2.e5: 4.Ld3 und 6.Db5+","Advance 2.e5: 4.Bd3 and 6.Qb5+"],"s":"e4 d5 e5 Bf5 d4 e6 Bd3 Bxd3 Qxd3 c5 Qb5+ Nc6 Qxb7 Nxd4","m":"e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 d3b5 b8c6 b5b7 c6d4"},
  {"id":"sc02","n":["…Dd6 Hauptlinie: 6.Le2","…Qd6 main line: 6.Be2"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d4 c6 Be2 Bg4 O-O e6 h3 Bxf3 Bxf3 Nbd7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1e2 c8g4 e1g1 e7e6 h2h3 g4f3 e2f3 b8d7"},
  {"id":"sc03","n":["…Dd6 Hauptlinie: 6.g3","…Qd6 main line: 6.g3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d4 c6 g3 Bf5 Bf4 Qd8","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 g2g3 c8f5 c1f4 d6d8"},
  {"id":"sc04","n":["…Dd6 Hauptlinie: 6.Le3","…Qd6 main line: 6.Be3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d4 c6 Be3 Bf5 Bd3 Bxd3 Qxd3 e6 O-O Be7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1e3 c8f5 f1d3 f5d3 d1d3 e7e6 e1g1 f8e7"},
  {"id":"sc05","n":["…Dd6 Hauptlinie: 6.Lc4","…Qd6 main line: 6.Bc4"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d4 c6 Bc4 Bg4 O-O e6 h3 Bxf3 Qxf3 Qxd4 Bb3 Nbd7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1c4 c8g4 e1g1 e7e6 h2h3 g4f3 d1f3 d6d4 c4b3 b8d7"},
  {"id":"sc06","n":["…Dd6 Hauptlinie: 6.Ld3","…Qd6 main line: 6.Bd3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d4 c6 Bd3 Bg4 O-O Nbd7 h3 Bxf3 Qxf3 Qxd4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1d3 c8g4 e1g1 b8d7 h2h3 g4f3 d1f3 d6d4"},
  {"id":"sc07","n":["…Dd6 Hauptlinie: 6.Lg5","…Qd6 main line: 6.Bg5"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d4 c6 Bg5 h6 Bh4 Bg4 Bg3 Qd8","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1g5 h7h6 g5h4 c8g4 h4g3 d6d8"},
  {"id":"sc08","n":["…Dd6: 5.Sb5","…Qd6: 5.Nb5"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 Nb5 Qd8 d4 a6 Nc3 Nc6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 c3b5 d6d8 d2d4 a7a6 b5c3 b8c6"},
  {"id":"sc09","n":["…Dd6: 5.Lc4","…Qd6: 5.Bc4"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 Bc4 Nc6 d3 a6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1c4 b8c6 d2d3 a7a6"},
  {"id":"sc10","n":["…Dd6: 5.Le2","…Qd6: 5.Be2"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 Be2 Nc6 d4 a6 O-O Bf5","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1e2 b8c6 d2d4 a7a6 e1g1 c8f5"},
  {"id":"sc11","n":["…Dd6: 5.d3","…Qd6: 5.d3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 d3 Nc6 g3 Bg4 Bg2 Nd4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d3 b8c6 g2g3 c8g4 f1g2 c6d4"},
  {"id":"sc12","n":["…Dd6: 5.Lb5+","…Qd6: 5.Bb5+"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Nf3 Nf6 Bb5+ c6 Ba4 Bg4 O-O Nbd7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1b5 c7c6 b5a4 c8g4 e1g1 b8d7"},
  {"id":"sc13","n":["…Dd6: 4.d4 mit 5.g3","…Qd6: 4.d4 with 5.g3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 d4 Nf6 g3 Bg4 f3 Bf5 Bf4 Qb6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d4 g8f6 g2g3 c8g4 f2f3 g4f5 c1f4 d6b6"},
  {"id":"sc14","n":["…Dd6: 4.Lc4 mit 5.Sf3","…Qd6: 4.Bc4 with 5.Nf3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Bc4 Nc6 Nf3 Nf6 O-O Bg4 h3 Bxf3 Qxf3 O-O-O","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 g1f3 g8f6 e1g1 c8g4 h2h3 g4f3 d1f3 e8c8"},
  {"id":"sc15","n":["…Dd6: 4.Lc4 mit 5.d3","…Qd6: 4.Bc4 with 5.d3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 Bc4 Nc6 d3 Nf6 Nf3 a6 O-O Bg4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 d2d3 g8f6 g1f3 a7a6 e1g1 c8g4"},
  {"id":"sc16","n":["…Dd6: 4.d3","…Qd6: 4.d3"],"s":"e4 d5 exd5 Qxd5 Nc3 Qd6 d3 Nc6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d3 b8c6"},
  {"id":"sc17","n":["3.Sf3 Lg4: 4.Le2 und 5.Sc3","3.Nf3 Bg4: 4.Be2 and 5.Nc3"],"s":"e4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Nc6 Nc3 Qd7 O-O O-O-O d3 e5 Be3 f5","m":"e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 b1c3 d5d7 e1g1 e8c8 d2d3 e7e5 c1e3 f7f5"},
  {"id":"sc18","n":["3.Sf3 Lg4: 4.Le2 und 5.0-0","3.Nf3 Bg4: 4.Be2 and 5.O-O"],"s":"e4 d5 exd5 Qxd5 Nf3 Bg4 Be2 Nc6 O-O O-O-O Nc3 Qd7","m":"e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 e1g1 e8c8 b1c3 d5d7"},
  {"id":"sc19","n":["3.Sf3 Lg4: 4.Sc3","3.Nf3 Bg4: 4.Nc3"],"s":"e4 d5 exd5 Qxd5 Nf3 Bg4 Nc3 Qe6+ Be2 Bxf3 gxf3 Nc6","m":"e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 b1c3 d5e6 f1e2 g4f3 g2f3 b8c6"},
  {"id":"sc20","n":["3.Df3","3.Qf3"],"s":"e4 d5 exd5 Qxd5 Qf3 Nf6 Qxd5 Nxd5 Bc4 Nb6 Bb3 Nc6","m":"e2e4 d7d5 e4d5 d8d5 d1f3 g8f6 f3d5 f6d5 f1c4 d5b6 c4b3 b8c6"},
  {"id":"sc21","n":["3.d4 e5: 4.dxe5","3.d4 e5: 4.dxe5"],"s":"e4 d5 exd5 Qxd5 d4 e5 dxe5 Qxd1+ Kxd1 Nc6 f4 f6","m":"e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 d4e5 d5d1 e1d1 b8c6 f2f4 f7f6"},
  {"id":"sc22","n":["3.d4 e5: 4.Sc3","3.d4 e5: 4.Nc3"],"s":"e4 d5 exd5 Qxd5 d4 e5 Nc3 Qxd4 Qxd4 exd4 Nb5 Bb4+ Bd2 Bxd2+ Kxd2 Kd8 Nxd4 Nf6","m":"e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3 d5d4 d1d4 e5d4 c3b5 f8b4 c1d2 b4d2 e1d2 e8d8 b5d4 g8f6"},
  {"id":"sc23","n":["3.c4","3.c4"],"s":"e4 d5 exd5 Qxd5 c4 Qe4+ Qe2 Qxe2+ Bxe2 Nc6","m":"e2e4 d7d5 e4d5 d8d5 c2c4 d5e4 d1e2 e4e2 f1e2 b8c6"},
  {"id":"sc24","n":["2.Sc3 d4: 3.Sce2","2.Nc3 d4: 3.Nce2"],"s":"e4 d5 Nc3 d4 Nce2 e5 d3 c5 f4 Nc6 Nf3 Bd6","m":"e2e4 d7d5 b1c3 d5d4 c3e2 e7e5 d2d3 c7c5 f2f4 b8c6 g1f3 f8d6"},
  {"id":"sc25","n":["2.Sc3 d4: 3.Sd5","2.Nc3 d4: 3.Nd5"],"s":"e4 d5 Nc3 d4 Nd5 e5 Nf3 c6","m":"e2e4 d7d5 b1c3 d5d4 c3d5 e7e5 g1f3 c7c6"},
  {"id":"sc26","n":["Vorstoß 2.e5: 4.Sf3 und 5.c3","Advance 2.e5: 4.Nf3 and 5.c3"],"s":"e4 d5 e5 Bf5 d4 e6 Nf3 c5 c3 Nc6 Bb5 Qb6 Bxc6+ bxc6","m":"e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 c2c3 b8c6 f1b5 d8b6 b5c6 b7c6"},
  {"id":"sc27","n":["Vorstoß 2.e5: 4.Sf3 und 5.Lb5+","Advance 2.e5: 4.Nf3 and 5.Bb5+"],"s":"e4 d5 e5 Bf5 d4 e6 Nf3 c5 Bb5+ Nd7 O-O a6","m":"e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 f1b5 b8d7 e1g1 a7a6"},
  {"id":"sc28","n":["Vorstoß 2.e5: 4.Ld3 und 6.c3","Advance 2.e5: 4.Bd3 and 6.c3"],"s":"e4 d5 e5 Bf5 d4 e6 Bd3 Bxd3 Qxd3 c5 c3 Nc6 Nf3 Rc8 O-O cxd4 cxd4 Nb4 Qb5+ Qd7","m":"e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 c2c3 b8c6 g1f3 a8c8 e1g1 c5d4 c3d4 c6b4 d3b5 d8d7"},
  {"id":"sc29","n":["Vorstoß 2.e5: 3.Sf3","Advance 2.e5: 3.Nf3"],"s":"e4 d5 e5 Bf5 Nf3 e6 d4 c5 c3 Nc6","m":"e2e4 d7d5 e4e5 c8f5 g1f3 e7e6 d2d4 c7c5 c2c3 b8c6"},
  {"id":"sc30","n":["2.Sf3 dxe4","2.Nf3 dxe4"],"s":"e4 d5 Nf3 dxe4 Ng5 e5 Nxe4 f5","m":"e2e4 d7d5 g1f3 d5e4 f3g5 e7e5 g5e4 f7f5"}
 ]}
];
const ALL=[]; REPS.forEach(r=>r.lines.forEach((l,i)=>ALL.push({id:'ln-'+l.id, src:'line', fen:START, moves:l.m.split(' '), premove:r.side==='b', name:(i+1)+'. '+l.n[L], theme:r.n[L], set:'Opening lines', rating:0, ln:l, rep:r})));
const byId={}; ALL.forEach(p=>byId[p.id]=p);
function Z(){ const s=prog.lines||(prog.lines={}); s.st=s.st||{}; s.log=s.log||[]; s.seq=s.seq||0; s.view=s.view==='free'?'free':'plan'; return s; }
const addDays=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const daysTo=d=>Math.max(0,Math.round((Date.parse(d)-Date.parse(today()))/864e5));
function txt(p){ return p.ln.s.split(' ').map((t,i)=>{ const m=L?t:t.replace(/[KQRBN]/g,c=>({K:'K',Q:'D',R:'T',B:'L',N:'S'}[c])); return i%2===0?(i/2+1)+'.'+m:m; }).join(' '); }
let guided=false, freeRun=false, one=null, single=false;
function counts(){ const st=Z().st, td=today(); let seen=0, done=0, newTd=0, can=0, wrong=0, due=0; for(const p of ALL){ const s=st[p.id]; if(!s) continue; seen++; if(s.first===td) newTd++; if(s.done){ done++; if(s.due<=td) due++; continue; } if(s.bad) wrong++; else if(s.okDay!==td) can++; }
  return {all:ALL.length, seen, done, newTd, can, wrong, due, open:seen-done, fresh:ALL.length-seen}; }
// order: 1. lines with a mistake, once GAP others were played · 2. rhythm of reviews that are due, lines that can gain a day today, and new lines · 3. remaining lines with a mistake
function lnPick(){ const z=Z(), st=z.st, td=today(), name=T('Skandinavisch','Scandinavian');
  single=false; if(one){ const p=one; one=null; single=true; if(z.view==='free') z.free=ALL.indexOf(p); queueKind=name+' · '+(z.view==='free'?T('frei üben ','free practice ')+(ALL.indexOf(p)+1)+'/'+ALL.length:T('selbst gewählt','your choice')); return p; }
  if(z.view==='free'){ const i=(z.free||0)%ALL.length; queueKind=name+' · '+T('frei üben ','free practice ')+(i+1)+'/'+ALL.length; return ALL[i]; }
  const notCur=a=>{ const b=a.filter(p=>!cur||p.id!==cur.id); return b.length?b:a; }, byLast=(a,b)=>(st[a.id].last||0)-(st[b.id].last||0);
  const live=ALL.filter(p=>st[p.id]&&!st[p.id].done);
  const wrongDue=live.filter(p=>st[p.id].bad&&z.seq-(st[p.id].last||0)>=LN.GAP).sort(byLast);
  if(wrongDue.length){ queueKind=name+' · '+T('🔁 nach Fehler','🔁 after a mistake'); return notCur(wrongDue)[0]; }
  const rev=ALL.filter(p=>st[p.id]&&st[p.id].done&&st[p.id].due<=td).sort(byLast), fade=live.filter(p=>!st[p.id].bad&&st[p.id].okDay!==td).sort(byLast);
  const c=counts(), fresh=(c.newTd<LN.NEW_DAY&&live.length<LN.WIP)?ALL.filter(p=>!st[p.id]):[];
  const k=(z.slot=(z.slot||0)+1)%3, order=k===0?['N','R','F']:['R','F','N'];
  for(const g of order){ if(g==='R'&&rev.length){ queueKind=name+' · '+T('Wiederholung','review'); return notCur(rev)[0]; }
    if(g==='F'&&fade.length){ queueKind=name+' · '+fade.length+T(' können heute einen Tag gutmachen',' can gain a day today'); return notCur(fade)[0]; }
    if(g==='N'&&fresh.length){ queueKind=name+' · '+T('neue Linie','new line'); return fresh[0]; } }
  const wrong=live.filter(p=>st[p.id].bad).sort(byLast); if(wrong.length){ queueKind=name+' · '+T('🔁 nach Fehler','🔁 after a mistake'); return notCur(wrong)[0]; }
  queueKind=name+' · '+T('für heute erledigt','done for today'); return null; }
function lnResult(o){ const z=Z(), st=z.st, td=today(), id=cur.id; if(o.skip) return;
  if(freeRun){ if(z.view==='free'&&ALL[(z.free||0)%ALL.length]===cur) z.free=((z.free||0)+1)%ALL.length; saveProg(); return; }
  const good=!!o.ok&&!o.hint&&!o.reveal; z.seq++; const s=st[id]||(st[id]={n:0,ok:0,okDay:'',first:td}); s.n++; s.last=z.seq;
  z.log.push([td,id,guided?2:good?1:0]); if(z.log.length>3000) z.log.splice(0,z.log.length-3000);
  if(guided){ saveProg(); return; }                                              // the run with the moves shown does not count as a clean day
  if(!good){ s.ok=0; s.okDay=''; s.bad=true; if(s.done){ s.done=false; s.rv=0; delete s.due; toast(T('Zurück in den Umlauf','Back into rotation')); } }
  else { s.bad=false;
    if(s.done){ s.rv=(s.rv||0)+1; s.due=addDays(td,LN.REVIEW[Math.min(s.rv,LN.REVIEW.length-1)]); }
    else if(s.okDay!==td){ s.ok++; s.okDay=td; if(s.ok>=LN.NEED){ s.done=true; s.rv=0; s.due=addDays(td,LN.REVIEW[0]); toast(T('Linie sitzt ✓','Line sits ✓')); if(typeof xpAdd==='function'&&typeof XP!=='undefined'&&XP.own) xpAdd('line',XP.own); } } }
  saveProg(); }
function lnStatus(p){ const s=Z().st[p.id], td=today(); if(freeRun) return T('Ohne Wertung','Not scored')+' · '+txt(p);
  if(!s) return txt(p);
  if(guided) return T('Kennengelernt. Sie kommt gleich noch einmal, dann aus dem Kopf.','Seen once. It comes back in a moment, then from memory.');
  if(s.done) return T('Sitzt ✓ · Wiederholung in ','Sits ✓ · review in ')+daysTo(s.due)+T(' Tagen',' days');
  if(s.bad) return T('Mit Fehler oder Tipp: Sie kommt gleich wieder, der Zähler steht wieder bei 0/','With a mistake or a hint: it comes back in a moment, the count is back at 0/')+LN.NEED+' · '+txt(p);
  return s.ok+'/'+LN.NEED+T(' Tagen sauber',' days clean')+(s.okDay===td?T(' · zählt erst morgen wieder',' · counts again tomorrow'):''); }
function lnMark(p){ const s=Z().st[p.id]; if(!s) return T('neu','new'); if(s.done) return '✓ '+T('sitzt','sits'); return '●'.repeat(s.ok)+'○'.repeat(Math.max(0,LN.NEED-s.ok))+(s.bad?' 🔁':''); }
function lnListHtml(){ return REPS.map(r=>'<h4>'+esc(r.n[L])+'</h4>'+ALL.filter(p=>p.rep===r).map(p=>'<div class="r" data-id="'+p.id+'"><span>'+esc(p.name)+'</span><span>'+lnMark(p)+'</span></div>').join('')).join(''); }
// ---------- hooks into the trainer ----------
{ const m=$('mode'); if(m&&![...m.options].some(o=>o.value===M)){ const o=document.createElement('option'); o.value=M; o.textContent='♜ '+T('Skandinavisch (Eröffnungslinien Zug für Zug nachspielen)','Scandinavian (replay the opening lines move by move)'); const a=[...m.options].find(x=>x.value==='jobava')||[...m.options].find(x=>x.value==='theory')||[...m.options].find(x=>x.value==='safe')||[...m.options].find(x=>x.value==='own'); a?a.after(o):m.appendChild(o); } }
{ const css=document.createElement('style'); css.textContent='.lnList{margin-top:8px}.lnList h4{margin:10px 0 4px;font-size:14px}.lnList div.r{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:14px;cursor:pointer}.lnList div.r span:last-child{white-space:nowrap;opacity:.8}'; document.head.appendChild(css); }
{ const f=pick; pick=function(){ return $('mode').value===M ? lnPick() : f(); }; }
{ const f=addMiss; addMiss=function(id){ if(byId[id]) return; f(id); }; }                                // lines stay out of the Blunder Pile
{ const f=logEvent; logEvent=function(o){ f(o); if(cur&&cur.src==='line') lnResult(o); }; }
{ const f=announce; announce=function(){ f(); if(!cur||cur.src!=='line'||solved) return; const n=cur.premove?Math.floor(line.length/2):Math.ceil(line.length/2), k=cur.premove?(ply+1)/2:ply/2+1;
    const fresh=freeRun&&!Z().st[cur.id];
    $('sub').textContent=guided?T('Neue Linie, spiele sie nach: ','New line, play it through: ')+txt(cur):fresh?T('Noch nicht gelernt, spiele sie nach: ','Not learned yet, play it through: ')+txt(cur):T('Spiele den Zug aus deinem Repertoire','Play the move from your repertoire')+' · '+T('Zug ','move ')+k+'/'+n; }; }
{ const f=tryMove; tryMove=function(uci){ const mine=cur&&cur.src==='line'&&ply<line.length, ex=mine?line[ply]:'', off=mine&&uci!==ex&&uci+'q'!==ex; const r=f(uci);
    if(off) $('sub').textContent=T('Das ist nicht der Zug aus deinem Repertoire. Versuch es nochmal.','That is not the move from your repertoire. Try again.')+((guided||freeRun&&!Z().st[cur.id])?' '+txt(cur):''); return r; }; }
{ const f=finish; finish=function(){ if(!(cur&&cur.src==='line')) return f(); const my=cur, ag=settings.autoGrade, d=today(), nw=(prog.days[d]||{}).new; settings.autoGrade='auto'; try{ f(); } finally { settings.autoGrade=ag; }
    if(prog.days[d]) prog.days[d].new=nw||0; delete prog.cards[my.id];                                    // not a card of the spaced-repetition mode
    if(typeof updateStats==='function') updateStats(); $('sub').textContent=lnStatus(my); saveProg(); renderHud(); }; }
{ const f=finishAfterReveal; finishAfterReveal=function(){ f(); if(cur&&cur.src==='line'){ delete prog.cards[cur.id]; $('sub').textContent=lnStatus(cur); saveProg(); renderHud(); } }; }
{ const f=load; load=function(p){ const m=$('mode').value, mine=!!(p&&p.src==='line'); if(mine){ const z=Z(); freeRun=z.view==='free'; guided=!freeRun&&!z.st[p.id]; } else { guided=false; freeRun=false; }
    f(p); if(mine) $('meta').innerHTML='<span>'+esc(queueKind)+'</span><span>'+esc(p.name)+'</span>';
    if(!p&&m===M){ const c=counts(); setMsg(T('Skandinavisch: für heute erledigt ✓','Scandinavian: done for today ✓'), c.fresh?T('Morgen kommen die nächsten Linien dazu. Wer weiterspielen will, stellt unten auf „Frei üben“.','The next lines join tomorrow. To keep playing, switch to "Free practice" below.'):T('Alles gespielt, was heute zählt. Unten auf „Frei üben“ stellen, um weiterzuspielen.','Everything that counts today is played. Switch to "Free practice" below to keep playing.')); } }; }
{ const hud=$('jobavaHud')||$('theoryHud')||$('safeHud')||$('ownHud')||$('missHud'); if(hud&&!$('lnHud')) hud.insertAdjacentHTML('afterend','<div class="hud hidden" id="lnHud"><div class="seqbar"><select id="lnView"><option value="plan">'+T('Tagesplan (Linien kommen, bis sie sitzen)','Daily plan (lines return until they sit)')+'</option><option value="free">'+T('Frei üben (alle Linien der Reihe nach, ohne Wertung)','Free practice (all lines in order, not scored)')+'</option></select></div><div class="seqbar"><select id="lnSel"></select></div><div class="note" id="lnInfo" style="margin-top:8px"></div><details id="lnDet"><summary class="note" style="cursor:pointer">'+T('Alle Linien mit Stand (antippen = diese Linie spielen)','All lines with status (tap = play this line)')+'</summary><div class="lnList" id="lnList"></div></details></div>');
  const v=$('lnView'); if(v){ v.value=Z().view; v.onchange=()=>{ Z().view=v.value; saveProg(); renderHud(); load(pick()); }; }
  const sl=$('lnSel'); if(sl) sl.onchange=()=>{ const p=byId[sl.value]; sl.value=''; if(!p) return; one=p; load(pick()); };
  const l=$('lnList'); if(l) l.onclick=e=>{ const r=e.target.closest('.r'); const p=r&&byId[r.dataset.id]; if(!p) return; one=p; $('lnDet').open=false; load(pick()); }; }
{ const f=renderHud; renderHud=function(){ f(); const on=$('mode').value===M, h=$('lnHud'); if(!h) return; h.classList.toggle('hidden',!on); if(!on) return; const c=counts();
    $('lnInfo').textContent=c.done+'/'+c.all+T(' Linien sitzen',' lines sit')+' · '+c.open+T(' im Umlauf',' in rotation')+' · '+T('können heute einen Tag gutmachen: ','can gain a day today: ')+c.can+(c.due?' · '+T('Wiederholungen fällig: ','reviews due: ')+c.due:'')+' · '+T('neu heute ','new today ')+c.newTd+'/'+LN.NEW_DAY+(c.fresh?' ('+c.fresh+T(' noch ungesehen',' still unseen')+')':'');
    $('lnList').innerHTML=lnListHtml(); const sl=$('lnSel'); if(sl) sl.innerHTML='<option value="">'+T('Linie selbst wählen …','Choose a line yourself …')+'</option>'+REPS.map(r=>'<optgroup label="'+esc(r.n[L])+'">'+ALL.filter(p=>p.rep===r).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+lnMark(p)+'</option>').join('')+'</optgroup>').join(''); }; }
{ const f=modeNote; modeNote=function(){ f(); if($('mode').value===M) $('modeNote').textContent=T('Skandinavisch mit Schwarz, deine Linien zum Nachspielen: Die App zieht für den Gegner, du spielst deine Züge. Beim ersten Mal stehen die Züge unter dem Brett, danach spielst du aus dem Kopf. Eine Linie sitzt nach sauberen Durchgängen an '+LN.NEED+' verschiedenen Tagen und kommt dann nach 7, 21 und 60 Tagen zur Wiederholung. Ein Fehler oder Tipp setzt sie zurück. Pro Tag kommen höchstens '+LN.NEW_DAY+' neue Linien dazu, solange weniger als '+LN.WIP+' im Umlauf sind. Über „Linie selbst wählen“ spielst du jede Linie sofort, auch eine neue; sie zählt wie jede andere.','The Scandinavian with Black, your lines to replay: the app moves for the opponent, you play your moves. The first time the moves are shown under the board, after that you play from memory. A line sits after clean runs on '+LN.NEED+' different days and then returns for review after 7, 21 and 60 days. A mistake or a hint resets it. At most '+LN.NEW_DAY+' new lines join per day while fewer than '+LN.WIP+' are in rotation. With "Choose a line yourself" you play any line at once, a new one too; it counts like any other.'); }; }
window.__lines={ALL, REPS, Z, lnPick, counts, LN};
if(settings.mode===M && $('mode').value!==M) $('mode').value=M;
if($('mode').value===M){ modeNote(); renderHud(); load(pick()); }
})();
