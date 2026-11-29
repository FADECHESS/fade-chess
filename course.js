/* Fade Chess – beginner course: from the first move to solving puzzles on your own.
   Copyright (c) 2026 Bernd Marquardt. All rights reserved.
   Builds on the 12 motif lessons (data/canon.json) and adds: an introduction, a worked example per lesson,
   help that fades inside each lesson (guided → leading question → alone), mixed rounds without the motif
   named, and a final round (data/course.json). */
(function(){
if(typeof puzzles==='undefined' || typeof prog==='undefined' || typeof pick!=='function' || typeof LESSONS==='undefined') return;
if(typeof LEVELS!=='undefined' && !LEVELS) return;
const T=(de,en)=>tr(de,en);
const ORDER=['intro','hanging','mate1','backrank','mix1','fork','pin','skewer','mix2','discovered','defender','promotion','mix3','mate2','trapped','deflection','exam'];
const N_GUIDED=4, N_QUESTION=10;   // puzzles 1–4 guided, 5–10 with the leading question, the rest alone
// leading question per motif
const Q={
 hanging:   ['Welche gegnerische Figur ist angegriffen, aber von nichts gedeckt?','Which enemy piece is attacked but defended by nothing?'],
 mate1:     ['Welche Schachs kannst du geben? Bei welchem kann der König nicht weg, nichts dazwischenziehen und nichts schlagen?','Which checks can you give? After which one can the king not move, nothing block and nothing take?'],
 backrank:  ['Hat der gegnerische König ein Fluchtfeld vor sich? Welche deiner Figuren kommt auf seine Grundreihe?','Does the enemy king have an escape square in front of it? Which of your pieces can reach its back rank?'],
 fork:      ['Von welchem Feld aus greift eine deiner Figuren zwei Ziele gleichzeitig an?','From which square does one of your pieces attack two targets at once?'],
 pin:       ['Welche gegnerische Figur darf nicht wegziehen, weil dahinter etwas Wertvolleres steht?','Which enemy piece cannot move away because something more valuable stands behind it?'],
 skewer:    ['Stehen zwei wertvolle gegnerische Figuren auf einer Linie? Greif die vordere an.','Are two valuable enemy pieces on one line? Attack the one in front.'],
 discovered:['Welche deiner Figuren versperrt einer anderen die Linie? Zieh sie mit einer eigenen Drohung weg.','Which of your pieces blocks the line of another? Move it away with a threat of its own.'],
 defender:  ['Welche Figur verteidigt das, was du haben willst? Kannst du sie schlagen oder vertreiben?','Which piece defends what you want? Can you take it or chase it away?'],
 promotion: ['Wie kommt dein Bauer auf die letzte Reihe? Was steht ihm noch im Weg?','How does your pawn reach the last rank? What is still in its way?'],
 mate2:     ['Welches Schach lässt dem König nur eine Antwort? Was setzt danach matt?','Which check leaves the king only one answer? What mates after that?'],
 trapped:   ['Welche gegnerische Figur hat kein sicheres Feld mehr? Greif sie an.','Which enemy piece has no safe square left? Attack it.'],
 deflection:['Welche gegnerische Figur hat eine Aufgabe, die sie nicht verlassen darf? Zwing sie weg.','Which enemy piece has a job it must not leave? Force it away.'],
};
const NAME={p:['Bauer','pawn'],n:['Springer','knight'],b:['Läufer','bishop'],r:['Turm','rook'],q:['Dame','queen'],k:['König','king']};
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
const L=LG==='en'?1:0;
const nom=t=>L?'the '+NAME[t][1]:(t==='q'?'die ':'der ')+NAME[t][0];
const Nom=t=>{ const s=nom(t); return s[0].toUpperCase()+s.slice(1); };
const acc=t=>L?'the '+NAME[t][1]:(t==='q'?'die Dame':t==='p'?'den Bauern':'den '+NAME[t][0]);
const won=t=>L?(t==='q'?'the queen':'a '+NAME[t][1])+' ('+VAL[t]+')':(t==='q'?'die Dame':t==='p'?'einen Bauern':'einen '+NAME[t][0])+' ('+VAL[t]+')';
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+T(' und ',' and ')+a[a.length-1];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- data ----------
let loading=null, demoWant=null, demo=null, help={n:0,ply:-1};
const ready=()=>!!(canon&&canon.units);
function buildUnits(c,x){ const legacy=(c.legacy||c.lessons).filter(l=>l.puzzles&&l.puzzles.length); const byId={}; for(const p of puzzles) byId[p.id]=p;
  const put=(o)=>{ const e=byId[o.id]; if(e&&e.src==='canon'){ Object.assign(e,o); return e; } puzzles.push(o); byId[o.id]=o; return o; };
  const units=[];
  for(const key of ORDER){ let ps=null, kind='lesson';
    if(key==='intro'){ kind='intro'; ps=x&&x.intro&&x.intro.map((p,k)=>put({id:p.id, fen:p.fen, moves:p.moves, theme:'', premove:!!p.premove, set:'Einsteiger-Kurs', src:'canon', unit:key, step:k, txt:[p.de,p.en]})); }
    else if(/^mix|^exam/.test(key)){ kind=key==='exam'?'exam':'mix'; const r=x&&x.rounds&&x.rounds[key]; ps=r&&r.map(p=>put({id:p.id, fen:p.fen, moves:p.moves, theme:p.theme, rating:p.rating, premove:true, set:'Einsteiger-Kurs', src:'canon', unit:key, lesson:p.lesson, url:'https://lichess.org/training/'+p.ref})); }
    else { const l=legacy.find(l=>l.key===key); ps=l&&l.puzzles.map(p=>put({id:p.id, fen:p.fen, moves:p.moves, theme:p.theme, rating:p.rating, premove:true, set:'Einsteiger-Kurs', src:'canon', unit:key, lesson:key, url:'https://lichess.org/training/'+p.id})); }
    if(ps&&ps.length) units.push({key, kind, puzzles:ps}); }
  for(const l of legacy) if(!ORDER.includes(l.key)) units.push({key:l.key, kind:'lesson', puzzles:l.puzzles.map(p=>put({id:p.id, fen:p.fen, moves:p.moves, theme:p.theme, rating:p.rating, premove:true, set:'Einsteiger-Kurs', src:'canon', unit:l.key, lesson:l.key, url:'https://lichess.org/training/'+p.id}))});
  let n=0, m=0; for(const u of units){ if(u.kind==='lesson') u.no=++n; if(u.kind==='mix') u.no=++m; }
  canon={lessons:units, units, legacy, nLessons:n, nMix:m}; return canon; }
canonLoad=function(){ if(ready()) return Promise.resolve(canon); if(loading) return loading;
  const base=canon?Promise.resolve(canon):(canonLoading||fetch('data/canon.json').then(r=>r.ok?r.json():Promise.reject(r.status)));
  const extra=fetch('data/course.json').then(r=>r.ok?r.json():null).catch(()=>null);
  loading=Promise.all([base,extra]).then(([c,x])=>buildUnits(c,x)).catch(e=>{ loading=null; throw e; }); return loading; };

// ---------- state ----------
function st(){ const s=prog.learn||(prog.learn={cur:0, done:{}, q:{}}); s.done=s.done||{}; s.q=s.q||{}; s.demo=s.demo||{}; s.att=s.att||{};
  if(ready() && s.v!==2){ const had=Object.keys(s.done).length>0 || Object.values(s.q).some(q=>q&&q.length);
    const old=canon.legacy[Math.min(s.cur||0, canon.legacy.length-1)];
    s.key=had&&old?old.key:canon.units[0].key; if(s.complete){ s.legacy=true; s.complete=false; }
    if(had) for(const l of canon.legacy) if(s.done[l.key]||l===old) s.demo[l.key]=true;   // wer schon unterwegs war, bekommt das Vormachen erst ab der nächsten neuen Lektion
    s.v=2; }
  return s; }
const unitOf=key=>canon.units.find(u=>u.key===key);
function curUnit(){ const s=st(); return unitOf(s.key)||canon.units[0]; }
function queue(u){ const s=st(); if(!s.q[u.key]) s.q[u.key]=u.puzzles.map(p=>p.id); return s.q[u.key]; }
function unitTitle(u){ return u.kind==='intro'?T('So funktioniert ein Puzzle','How a puzzle works'):u.kind==='mix'?T('Gemischte Runde ','Mixed round ')+u.no:u.kind==='exam'?T('Abschlussrunde','Final round'):(LESSONS[u.key]?LESSONS[u.key][LG][0]:u.key); }
function unitLabel(u){ return u.kind==='intro'?T('Einführung','Introduction'):u.kind==='lesson'?T('Lektion ','Lesson ')+u.no+': '+unitTitle(u):unitTitle(u); }
learnTitle=function(l){ return unitTitle(l); };
const inCourse=()=>!!(ready() && cur && cur.src==='canon' && cur.unit && $('mode').value==='learn');
function phase(p){ const u=unitOf(p.unit); if(!u) return ''; if(u.kind==='intro') return 'I'; if(u.kind!=='lesson') return 'M'; const i=u.puzzles.indexOf(p); return i<N_GUIDED?'A':i<N_QUESTION?'B':'C'; }
function firstOpen(){ const s=st(); const i=canon.units.findIndex(u=>u.kind!=='intro'&&!s.done[u.key]); return i<0?canon.units.length-1:i; }   // die Einführung darf man überspringen

// ---------- picking and results ----------
learnPick=function(){
  if(!ready()){ canonLoad().then(()=>{ if($('mode').value==='learn'&&!cur) load(pick()); else learnCard(); }).catch(()=>setMsg(T('Der Kurs konnte nicht geladen werden','The course could not be loaded'),T('Prüfe deine Verbindung und lade die Seite neu.','Check your connection and reload the page.'))); setMsg(T('Lade den Kurs …','Loading the course …'),''); return null; }
  const s=st(), u=curUnit(); let q=queue(u); if(!q.length) q=s.q[u.key]=u.puzzles.map(p=>p.id);   // abgeschlossene Einheit: zum Wiederholen neu durchlaufen
  const p=u.puzzles.find(x=>x.id===q[0])||null;
  queueKind=T('Einsteiger-Kurs · ','Beginner course · ')+unitLabel(u);
  demoWant=(p && u.kind==='lesson' && !s.demo[u.key] && p===u.puzzles[0])?p.id:null;
  return p; };
learnResult=function(ok){ if(!ready()||!cur||cur.src!=='canon'||!cur.unit) return; const s=st(), u=curUnit(); if(cur.unit!==u.key) return;
  const q=queue(u), i=q.indexOf(cur.id); if(i<0) return;
  const a=s.att[u.key]||(s.att[u.key]={n:0, ok:0, ids:{}}); if(!a.ids[cur.id]){ a.ids[cur.id]=1; a.n++; if(ok) a.ok++; }
  if(u.kind==='intro') ok=true;                         // die Einführung erklärt nur die Bedienung – jeder Schritt zählt
  q.splice(i,1); if(!ok) q.splice(Math.min(3,q.length),0,cur.id);   // nicht sauber gelöst: kommt nach drei anderen wieder
  if(!q.length && !s.done[u.key]){ s.done[u.key]=true; unitDone(u); }
  saveProg(); learnCard(); };
function unitDone(u){ const s=st(), us=canon.units, i=us.indexOf(u); const a=s.att[u.key]||{n:0,ok:0};
  const open=x=>x.kind!=='intro'&&!s.done[x.key];   // die Einführung ist freiwillig und hält den Abschluss nicht auf
  const next=us.slice(i+1).find(open)||us.find(open);
  if(u.kind==='exam'){ const rate=a.n?a.ok/a.n:0; s.lvl=rate>=.85?1000:rate>=.65?900:800; }
  if(!next) s.complete=true;
  if(u.kind==='exam'||!next){ toast(T('Kurs geschafft! Du löst jetzt selbstständig Puzzles.','Course complete! You now solve puzzles on your own.')); fireworks(8,9); if(next) s.key=next.key; }
  else { s.key=next.key; toast(u.kind==='mix'?unitTitle(u)+T(' geschafft: ',' done: ')+a.ok+T(' von ',' of ')+a.n+T(' auf Anhieb',' at the first attempt'):T('Geschafft: ','Complete: ')+unitTitle(u)); fireworks(4,5); } }
learnGo=function(i){ if(!ready()) return; const s=st(), u=canon.units[i]; if(!u) return; if(!(i<=firstOpen() || s.done[u.key] || s.legacy)) return; s.key=u.key; saveProg(); prog.resume=null; load(pick()); };

// ---------- what a move does (for hints, the worked example and the summary) ----------
function inCheck(p){ const w=p.turn==='w', k=kingSq(p.b,w); return k>=0 && attacked(p.b,k,!w); }
function hasMove(p){ const w=p.turn==='w'; for(let i=0;i<64;i++){ const c=p.b[i]; if(c && isWhite(c)===w && legalTargets(p,i).length) return true; } return false; }
function kindOf(p,u){ const from=sqIdx(u.slice(0,2)), to=sqIdx(u.slice(2,4)), pc=(p.b[from]||'p').toLowerCase();
  const ep=pc==='p' && (from-to)%8!==0 && !p.b[to]; const cap=p.b[to]?p.b[to].toLowerCase():ep?'p':'';
  const np=applyMove(p,u), check=inCheck(np), mate=check&&!hasMove(np);
  return {from, to, pc, cap, check, mate, promo:u[4]||'', castle:pc==='k'&&Math.abs(from-to)===2, np}; }
function describe(p,u){ const k=kindOf(p,u), sq=u.slice(2,4);
  let s=k.castle?T('Rochade','Castling'):k.cap?Nom(k.pc)+T(' schlägt ',' takes ')+acc(k.cap)+T(' auf ',' on ')+sq:Nom(k.pc)+T(' zieht nach ',' moves to ')+sq;
  if(k.promo) s+=T(' und wird zur Dame',' and becomes a queen');
  return s+(k.mate?T(' – Matt.',' – checkmate.'):k.check?T(' – Schach.',' – check.'):'.'); }
function typeText(p,u){ const k=kindOf(p,u);
  if(k.mate) return T('Der beste Zug setzt matt.','The best move is checkmate.');
  if(k.promo) return T('Ein Bauer wandelt sich um.','A pawn promotes.');
  if(k.cap&&k.check) return T('Der beste Zug schlägt etwas und gibt dabei Schach.','The best move takes something and gives check.');
  if(k.check) return T('Der beste Zug ist ein Schach.','The best move is a check.');
  if(k.cap) return T('Der beste Zug schlägt etwas.','The best move takes something.');
  return T('Der beste Zug ist ein stiller Zug: kein Schach, kein Schlagen. Er stellt eine Drohung auf.','The best move is a quiet move: no check, no capture. It sets up a threat.'); }
function recap(p){ let q=parseFEN(p.fen); const start=p.premove?1:0, got=[], lost=[]; let promo=0, mate=false;
  p.moves.forEach((u,i)=>{ const k=kindOf(q,u); if(i>=start){ const mine=(i-start)%2===0; if(k.cap) (mine?got:lost).push(k.cap); if(k.promo&&mine) promo++; if(k.mate&&mine) mate=true; } q=k.np; });
  if(mate) return T('Das ist Matt.','That is checkmate.');
  const net=got.reduce((a,t)=>a+VAL[t],0)-lost.reduce((a,t)=>a+VAL[t],0)+8*promo; if(net<=0) return '';
  const parts=[]; if(promo) parts.push(T('Dein Bauer wird zur Dame','Your pawn becomes a queen')); if(got.length) parts.push(T('Du gewinnst ','You win ')+list(got.map(won)));
  return parts.join('. ')+(lost.length?T(' und gibst dafür ',' and give up ')+list(lost.map(won))+T(' ab',''):'')+T('. Bilanz: +','. Balance: +')+net+'.'; }

// ---------- help that steps up: kind of move → piece → target square ----------
function levels(p){ const ph=phase(p); return ph==='I'?['piece','target']:ph==='A'?['type','target']:ph==='M'?['motif','type','piece','target']:['type','piece','target']; }
function helpStep(){ if(!cur||solved||ply>=line.length) return; if(help.ply!==ply) help={n:0, ply};
  const lv=levels(cur); help.n=Math.min(help.n+1, lv.length); const what=lv[help.n-1], u=line[ply], from=sqIdx(u.slice(0,2)), to=sqIdx(u.slice(2,4));
  const head=T('Tipp ','Hint ')+help.n+T(' von ',' of ')+lv.length;
  if(what==='motif'){ const t=LESSONS[cur.lesson]; setMsg(head, T('Das Motiv: ','The motif: ')+(t?t[LG][0]:'')+'. '+(Q[cur.lesson]?Q[cur.lesson][L]:'')); }
  else if(what==='type') setMsg(head, typeText(pos,u));
  else if(what==='piece'){ hintSq=from; render(); setMsg(head, T('Die markierte Figur zieht.','The marked piece moves.')); }
  else { hintSq=from; marks={[to]:'hint'}; render(); setMsg(head, T('Von dem einen markierten Feld auf das andere.','From one marked square to the other.')); }
  $('msg').className='msg'; }
{ const f=$('btnHint').onclick; $('btnHint').onclick=function(e){ if(!inCourse()) return f&&f.call(this,e); if(demo) return; if(rp.viewing) rpGo(rp.max); if(locked||!cur||solved) return; usedHint=true; saveResume(); helpStep(); }; }
{ const f=tryMove; tryMove=function(uci){ const course=inCourse()&&!demo, exp=line[ply], wrong=course&&!(uci===exp||(uci+'q')===exp), my=cur, at=ply; const r=f(uci);
    if(wrong) setTimeout(()=>{ if(cur!==my||ply!==at||solved||locked) return; const ph=phase(my);
      if(ph==='C'||ph==='M'){ setMsg(T('Noch nicht','Not yet'), T('Geh die drei Fragen durch: Schach? Schlagen? Drohung? Wenn du feststeckst, hilft »Tipp«.','Go through the three questions: check? capture? threat? If you are stuck, “Hint” helps.')); $('msg').className='msg'; }
      else helpStep(); }, 850);
    return r; }; }

// ---------- worked example: the first puzzle of every lesson is shown first, then solved by the learner ----------
function demoPanel(){ if(!demo||demo.stage==='wait') return ''; return '<div class="cdemo"><b>'+T('Schau zuerst zu','Watch first')+'</b><p>'+esc(demo.text)+'</p><button class="b p" id="demoBtn">'+esc(demo.btn)+'</button></div>'; }
function demoShow(){ locked=true; hintSq=null; const pre=cur.premove&&ply>0?cur.moves[ply-1]:null;
  demo.stage='ready'; demo.btn=T('Zeig mir den Zug ▶','Show me the move ▶');
  demo.text=(pre?T('Der Gegner hat gerade ','Your opponent has just played ')+sanish(parseFEN(cur.fen),pre)+T(' gezogen. ','. '):'')+(Q[cur.lesson]?Q[cur.lesson][L]:'');
  setMsg(T('Schau zu','Watch'), T('Dieses erste Puzzle wird dir vorgemacht. Danach löst du es selbst.','This first puzzle is shown to you. Then you solve it yourself.')); learnCard(); }
async function demoNext(){ if(!demo||!cur||demo.busy||demo.stage==='wait') return; const p=cur;
  if(demo.stage==='end'){ const s=st(); s.demo[p.unit]=true; saveProg(); demo=null; const k=queueKind; load(p); queueKind=k; return; }
  demo.busy=true; const mine=(ply-(p.premove?1:0))%2===0, u=line[ply], txt=describe(pos,u), to=sqIdx(u.slice(2,4));
  if(!(await playLine())){ if(demo) demo.busy=false; return; } if(!demo||cur!==p) return;
  marks={[to]:mine?'good':''}; render(); demo.busy=false;
  if(ply>=line.length){ demo.stage='end'; demo.text=(mine?txt:T('Der Gegner antwortet: ','Your opponent replies: ')+txt)+' '+recap(p); demo.btn=T('Jetzt selbst lösen','Now solve it yourself'); }
  else { demo.stage='run'; demo.text=mine?txt:T('Der Gegner antwortet: ','Your opponent replies: ')+txt; demo.btn=T('Weiter ▶','Next ▶'); }
  learnCard(); }
{ const f=$('btnSolution').onclick; $('btnSolution').onclick=function(e){ if(demo&&inCourse()) return; return f&&f.call(this,e); }; }
{ const f=$('btnNext').onclick; $('btnNext').onclick=function(e){ if(demo&&inCourse()){ if(demo.stage==='wait') return; demo.stage='end'; demo.busy=false; demoNext(); return; } return f&&f.call(this,e); }; }
{ const f=$('btnRetry').onclick; $('btnRetry').onclick=function(e){ if(demo&&inCourse()) return; return f&&f.call(this,e); }; }

// ---------- hooks into loading, the moment the learner is to move, and the end of a puzzle ----------
{ const f=load; load=function(p){ help={n:0, ply:-1}; const mine=!!(p && p.src==='canon' && p.unit && ready() && $('mode').value==='learn');
    demo=(mine&&demoWant===p.id)?{id:p.id, stage:'wait', text:'', btn:''}:null; demoWant=null; const r=f(p);
    if(mine){
      const u=unitOf(p.unit), m=$('meta'); if(u&&m){ if(u.kind==='intro') m.innerHTML='<span>'+esc(queueKind)+'</span>'; else if(u.kind!=='lesson'&&p.theme) m.innerHTML=m.innerHTML.replace(' · '+p.theme+' · ',' · '); }
      learnCard(); }
    return r; }; }
if(typeof loadResume==='function'){ const f=loadResume; loadResume=function(p,r){ demo=null; demoWant=null; help={n:0, ply:-1}; const x=f(p,r); if(inCourse()) learnCard(); return x; }; }
{ const f=announce; announce=function(){ f(); if(!inCourse()) return; help={n:0, ply};
    if(demo&&demo.id===cur.id){ if(demo.stage==='wait') demoShow(); return; }
    const ph=phase(cur);
    if(ph==='A'&&ply<line.length){ hintSq=sqIdx(line[ply].slice(0,2)); render(); $('sub').textContent=T('Die markierte Figur zieht. Finde ihr Feld.','The marked piece moves. Find its square.'); }
    else if(ph==='I') $('sub').textContent=T('Lies oben den Schritt und zieh dann.','Read the step above, then move.'); }; }
function afterEnd(p, clean, revealed){ const u=unitOf(p.unit), ph=phase(p), bits=[];
  if(u&&u.kind!=='lesson'&&u.kind!=='intro'&&LESSONS[p.lesson]) bits.push(T('Motiv: ','Motif: ')+LESSONS[p.lesson][LG][0]+'.');
  const rc=recap(p); if(rc) bits.push(rc);
  const hold=revealed || !clean || ph==='A' || ph==='B' || ph==='I';
  if(hold&&!revealed){ rp.touched=true; bits.push(T('Weiter mit »Weiter →«.','Continue with “Next →”.')); }   // kein automatisches Weiterspringen, solange es etwas zu lesen gibt
  const secs=(/^\d+ s/.exec($('sub').textContent)||[''])[0];   // im Kurs keine Wiederholungsplanung anzeigen – hier zählt nur, was passiert ist
  if(!revealed) $('sub').textContent=[secs].concat(bits.length?[bits.join(' ')]:[]).filter(Boolean).join(' · ');
  else if(bits.length) $('sub').textContent=bits.join(' ');
  learnCard(); }
{ const f=finish; finish=function(){ const p=cur, course=inCourse(), clean=!hadError&&!usedHint; f(); if(course) afterEnd(p, clean, false); }; }
{ const f=finishAfterReveal; finishAfterReveal=function(){ const p=cur, course=inCourse(); f(); if(course) afterEnd(p, false, true); }; }

// ---------- the course card above the board ----------
learnCard=function(){ const box=$('learnBox'); if(!box) return; const on=$('mode').value==='learn'; box.classList.toggle('hidden',!on); if(!on) return;
  if(!ready()){ box.innerHTML='<p class="note">'+T('Lade den Kurs …','Loading the course …')+'</p>'; return; }
  const s=st(), us=canon.units, u=curUnit(), q=queue(u), tot=u.puzzles.length, done=!!s.done[u.key], got=done&&!q.length?tot:tot-q.length;
  const p=(cur&&cur.unit===u.key)?cur:u.puzzles.find(x=>x.id===q[0])||u.puzzles[0], ph=phase(p), t=LESSONS[u.key];
  let head='', body='';
  if(u.kind==='intro'){ const tx=p.txt?p.txt[L]:['','']; head=T('Einführung · Schritt ','Introduction · step ')+((p.step||0)+1)+T(' von ',' of ')+tot+': '+esc(tx[0]); body='<p class="note cq">'+esc(tx[1])+'</p>'; }
  else if(u.kind==='lesson'){ head=T('Lektion ','Lesson ')+u.no+T(' von ',' of ')+canon.nLessons+': '+esc(unitTitle(u));
    const stage=ph==='A'?0:ph==='B'?1:2, names=[T('Geführt','Guided'),T('Mit Leitfrage','Leading question'),T('Allein','On your own')];
    const what=[T('Die Figur, die zieht, ist markiert. Du findest das Feld.','The piece that moves is marked. You find the square.'),T('Keine Markierung mehr. Die Leitfrage zeigt dir, wonach du suchst.','No marking any more. The leading question tells you what to look for.'),T('Ohne Hilfe im Voraus. Nur der Name der Lektion verrät das Motiv.','No help in advance. Only the lesson title tells you the motif.')];
    if(stage===0 && t) body+='<p class="note" style="margin:0">'+esc(t[LG][1])+'</p>';
    if(stage<2 && Q[u.key] && !demo) body+='<p class="note cq"><b>'+T('Leitfrage: ','Leading question: ')+'</b>'+esc(Q[u.key][L])+'</p>';
    body+=demoPanel();
    body+='<div class="cstage">'+names.map((n,i)=>'<span class="'+(i===stage?'on':i<stage?'past':'')+'">'+(i+1)+' · '+n+'</span>').join('')+'</div>'+(demo?'':'<p class="note" style="margin:4px 0 0">'+what[stage]+'</p>'); }
  else { const known=us.slice(0,us.indexOf(u)).filter(x=>x.kind==='lesson').map(x=>unitTitle(x));
    head=u.kind==='exam'?T('Abschlussrunde','Final round'):T('Gemischte Runde ','Mixed round ')+u.no+T(' von ',' of ')+canon.nMix;
    body='<p class="note" style="margin:0">'+(u.kind==='exam'
      ?T('Zwanzig Puzzles quer durch alle Motive, ohne Hilfe im Voraus. Was du auf Anhieb löst, bestimmt deine Startstufe im adaptiven Training.','Twenty puzzles across all motifs, with no help in advance. What you solve at the first attempt sets your starting level in adaptive training.')
      :T('Ab hier steht kein Motiv mehr dabei, so wie in echten Puzzles. Du musst selbst erkennen, was in der Stellung steckt.','From here on no motif is named, just like in real puzzles. You have to see for yourself what the position holds.'))+'</p>'
      +'<p class="note cq"><b>'+T('Die drei Fragen: ','The three questions: ')+'</b>'+T('1. Kann ich Schach geben? 2. Kann ich etwas schlagen? 3. Kann ich etwas drohen?','1. Can I give check? 2. Can I take something? 3. Can I threaten something?')+'</p>'
      +(u.kind==='mix'&&known.length?'<p class="note" style="margin:4px 0 0">'+T('Mögliche Motive: ','Possible motifs: ')+esc(known.join(' · '))+'</p>':''); }
  const a=s.att.exam, fin=!!s.done.exam;
  box.innerHTML='<h2 style="margin:0 0 4px">'+head+'</h2>'+body
    +'<div class="lprog"><i style="width:'+Math.round(100*got/tot)+'%"></i></div><p class="note" style="margin:6px 0 0">'+got+T(' von ',' of ')+tot+(u.kind==='intro'?T(' Schritten',' steps'):T(' Puzzles sauber gelöst',' puzzles solved cleanly'))+(done?T(' · abgeschlossen ✓',' · complete ✓'):u.kind==='intro'?'':T(' · Fehler und Tipps kommen später noch einmal',' · misses and hints come back a little later'))+'</p>'
    +'<div class="ldots">'+us.map((x,i)=>'<button data-i="'+i+'" class="'+(x===u?'cur':s.done[x.key]?'done':'')+'" title="'+esc(unitLabel(x))+'"'+((i<=firstOpen()||s.done[x.key]||s.legacy)?'':' disabled')+'>'+(s.done[x.key]&&x!==u?'✓':x.kind==='intro'?'👋':x.kind==='mix'?'🔀':x.kind==='exam'?'🏁':x.no)+'</button>').join('')+'</div>'
    +((fin||s.legacy)?'<p class="note" style="margin:8px 0 0">'+(fin?T('Abschlussrunde: ','Final round: ')+(a?a.ok:0)+T(' von ',' of ')+(a?a.n:0)+T(' auf Anhieb. Du löst jetzt selbstständig Puzzles. Deine Startstufe: etwa ',' at the first attempt. You now solve puzzles on your own. Your starting level: about ')+(s.lvl||900)+'.':T('Du hast die 12 Lektionen geschafft. Neu sind die Einführung, die gemischten Runden und die Abschlussrunde.','You finished the 12 lessons. The introduction, the mixed rounds and the final round are new.'))+' <button class="b p" id="learnNext">'+T('Zum adaptiven Training','Go to adaptive training')+'</button></p>':'');
  box.querySelectorAll('.ldots button').forEach(b=>b.onclick=()=>learnGo(+b.dataset.i));
  const db=$('demoBtn'); if(db) db.onclick=demoNext;
  const nx=$('learnNext'); if(nx) nx.onclick=()=>{ $('mode').value='arts'; settings.mode='arts'; saveSettings(); renderHud(); levelSet(s.lvl||900); }; };

// ---------- labels and styles ----------
{ const css=document.createElement('style'); css.textContent='.cq{margin:6px 0 0;padding-left:8px;border-left:3px solid #7df9ff;font-size:13px;color:inherit}.cstage{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.cstage span{font:600 12px system-ui,sans-serif;padding:3px 9px;border-radius:999px;border:1px solid #3a3f55;opacity:.55}.cstage span.past{opacity:.8;border-color:#2bd67b}.cstage span.on{opacity:1;background:#7df9ff;color:#0a0420;border-color:#7df9ff}.cdemo{margin-top:8px;padding:8px 10px;border-radius:10px;background:#ffffff12}.cdemo p{margin:4px 0 8px;font-size:14px;line-height:1.4}'; document.head.appendChild(css); }
function labels(){ const o=document.querySelector('#mode option[value=learn]'); if(o) o.textContent='🌱 '+T('Einsteiger-Kurs (Schritt für Schritt)','Beginner course (step by step)');
  const b=$('levelNew'), sm=b&&b.querySelector('small'); if(sm) sm.textContent=T('Ich kenne nur die Regeln · Kurs von der Einführung bis zum selbstständigen Lösen','I only know the rules · course from the introduction to solving on your own'); }
labels(); setTimeout(labels,0); setTimeout(labels,1500);
{ const f=modeNote; modeNote=function(){ f(); if($('mode').value==='learn'&&$('modeNote')) $('modeNote').textContent=T('Für alle, die die Regeln kennen und noch keine Erfahrung haben. Erst eine kurze Einführung, dann 12 Motive mit je 20 Puzzles. In jeder Lektion nimmt die Hilfe ab: vorgemacht, geführt, mit Leitfrage, allein. Dazwischen gemischte Runden ohne Motiv-Angabe, am Ende eine Abschlussrunde.','For anyone who knows the rules but has no experience yet. First a short introduction, then 12 motifs of 20 puzzles each. In every lesson the help fades: shown, guided, with a leading question, on your own. In between there are mixed rounds with no motif named, and a final round at the end.'); }; }
try{ modeNote(); if($('mode').value==='learn'){ learnCard(); if(!cur) canonLoad().then(()=>{ if($('mode').value==='learn'&&!cur) load(pick()); else learnCard(); }).catch(()=>{}); } }catch(e){}
})();
