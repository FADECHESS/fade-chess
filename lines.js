/* Fade Chess – opening lines: replay your repertoire move by move until it sits.
   Copyright (c) 2026 Bernd Marquardt. All rights reserved.
   A line is a fixed sequence of moves. The trainer plays the opponent's moves, you play your own. The first run of a new
   line shows the moves; from then on you play from memory. A line "sits" after clean runs on NEED different days; then it
   comes back for a review after 7, 21 and 60 days. A mistake or a hint resets the line and brings it back after a few
   others. New lines come in repertoire order, at most NEW_DAY a day and only while fewer than WIP are in rotation.
   "Known lines only" trains the lines you have already seen and brings in no new ones. "Free practice" plays all lines in
   order without scoring. Every move of yours has a short reason (WHY, keyed by the moves played before it): it is shown
   after the move, or before it as a learning aid (then the run does not count as a clean day).
   There can be several sets of lines (REPS); prog.lines.rep holds the one set that is trained; sets are never mixed. */
(function(){
if(typeof puzzles==='undefined' || typeof prog==='undefined' || typeof pick!=='function' || typeof load!=='function') return;
if(typeof LEVELS!=='undefined' && !LEVELS) return;
const T=(de,en)=>tr(de,en), L=LG==='en'?1:0, M='lines';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LN={NEED:3, GAP:2, NEW_DAY:4, WIP:8, REVIEW:[7,21,60]};
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
// repertoires: side = the side you play; m = moves from the starting position (UCI), s = the same in notation
const REPS=[
 {key:'scandi', side:'b', n:['Skandinavisch 1 · …Dd6','Scandinavian 1 · …Qd6'], lines:[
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
 ]},
 {key:'scandiQa5', side:'b', n:['Skandinavisch 2 · …Da5','Scandinavian 2 · …Qa5'], lines:[
  {"id":"qa01","n":["…Da5: Pin Powerplay","…Qa5: Pin Powerplay"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nf6 Bc4 Nc6 d3 Bg4 Bd2 Qh5 h3 Nd4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4 b8c6 d2d3 c8g4 c1d2 a5h5 h2h3 c6d4"},
  {"id":"qa02","n":["…Da5: Rook Snag","…Qa5: Rook Snag"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd2 e6 Ne4 Qb6 Nxf6+ gxf6 c3 Qxb2 Rb1 Qxb1 Qxb1 Bxb1","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 c2c3 b6b2 a1b1 b2b1 d1b1 f5b1"},
  {"id":"qa03","n":["…Da5: Pawn Heist","…Qa5: Pawn Heist"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd2 e6 Ne4 Qb6 Nxf6+ gxf6 c3 Qxb2","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 c2c3 b6b2"},
  {"id":"qa04","n":["…Da5: Pawn Grab","…Qa5: Pawn Grab"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 f3 Bd7 Bc4 Qb6 Rb1 Qxd4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f2f3 g4d7 f1c4 a5b6 a1b1 b6d4"},
  {"id":"qa05","n":["…Da5: Castle Trap","…Qa5: Castle Trap"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd2 e6 Bc4 Bb4 a3 Bxc3 Bxc3 Qb6 O-O Nc6 d5 O-O-O","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3 b4c3 d2c3 a5b6 e1g1 b8c6 d4d5 e8c8"},
  {"id":"qa06","n":["…Da5: Bishop Hunt","…Qa5: Bishop Hunt"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd3 Nc6 Nf3 Bg4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1d3 b8c6 g1f3 c8g4"},
  {"id":"qa07","n":["…Da5: Bishop Strike","…Qa5: Bishop Strike"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 Be2 Bxe2","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f1e2 g4e2"},
  {"id":"qa08","n":["…Da5: Square Weakener","…Qa5: Square Weakener"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd3 Nc6 Ne2 Bg4 f3 Bf5","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1d3 b8c6 g1e2 c8g4 f2f3 g4f5"},
  {"id":"qa09","n":["…Da5: Pressure Point","…Qa5: Pressure Point"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 Nf3 Qf5 Be2 Nc6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1e2 b8c6"},
  {"id":"qa10","n":["…Da5: Queen Surge","…Qa5: Queen Surge"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 Bc4 Nf6 d3 Bg4 Nf3 e6 Bd2 Qh5","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4 g8f6 d2d3 c8g4 g1f3 e7e6 c1d2 a5h5"},
  {"id":"qa11","n":["…Da5: Total Pin","…Qa5: Total Pin"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bc4 Bg4 Nf3 Nc6 h3 Qh5 Be2 O-O-O Be3 e5 d5 Bb4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 g1f3 b8c6 h2h3 a5h5 c4e2 e8c8 c1e3 e7e5 d4d5 f8b4"},
  {"id":"qa12","n":["…Da5: Solid Queenside","…Qa5: Solid Queenside"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd2 e6 Ne4 Qb6 Nxf6+ gxf6 Bc3 Nc6 Bd3 Bxd3 Qxd3 O-O-O","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 d2c3 b8c6 f1d3 f5d3 d1d3 e8c8"},
  {"id":"qa13","n":["…Da5: Pawn Wrecker","…Qa5: Pawn Wrecker"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 Nf3 Qf5 Bd3 Bxf3 Qxf3 Qxf3 gxf3 Nc6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 d1f3 f5f3 g2f3 b8c6"},
  {"id":"qa14","n":["…Da5: Bishop Retreat","…Qa5: Bishop Retreat"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 Bc4 Nf6 d3 Bg4 f3 Bd7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4 g8f6 d2d3 c8g4 f2f3 g4d7"},
  {"id":"qa15","n":["…Da5: Calm Exchange","…Qa5: Calm Exchange"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd3 Bxd3 Qxd3 e6 O-O Be7 Bd2 O-O Ne4 Qa6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1d3 f5d3 d1d3 e7e6 e1g1 f8e7 c1d2 e8g8 c3e4 a5a6"},
  {"id":"qa16","n":["…Da5: Pawn Prod","…Qa5: Pawn Prod"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bc4 Bg4 f3 Bd7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 f2f3 g4d7"},
  {"id":"qa17","n":["…Da5: Pinning Attack","…Qa5: Pinning Attack"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 Nf3 Nf6 Bc4 Nc6 O-O Bg4","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4 b8c6 e1g1 c8g4"},
  {"id":"qa18","n":["…Da5: Mirror Play","…Qa5: Mirror Play"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bf4 Bf5","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1f4 c8f5"},
  {"id":"qa19","n":["…Da5: Major Exchange","…Qa5: Major Exchange"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 Nf3 Qf5 Bd3 Bxf3 Bxf5 Bxd1 Rxd1 e6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 d3f5 f3d1 a1d1 e7e6"},
  {"id":"qa20","n":["…Da5: Simple Setup","…Qa5: Simple Setup"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bc4 e6 O-O c6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1c4 e7e6 e1g1 c7c6"},
  {"id":"qa21","n":["…Da5: Wise Retreat","…Qa5: Wise Retreat"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 f3 Bd7 Bc4 Qb6 Nge2 e6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f2f3 g4d7 f1c4 a5b6 g1e2 e7e6"},
  {"id":"qa22","n":["…Da5: Safe Harbor","…Qa5: Safe Harbor"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Be2 e6 O-O c6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1e2 e7e6 e1g1 c7c6"},
  {"id":"qa23","n":["…Da5: Damage Dodge","…Qa5: Damage Dodge"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Bd2 Bg4 Nf3 Qf5 Bd3 Bxf3 gxf3 Qd7","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 g2f3 f5d7"},
  {"id":"qa24","n":["…Da5: Kingside Safe","…Qa5: Kingside Safe"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd2 e6 Bc4 Bb4 a3 Bxc3 Bxc3 Qb6 O-O Nc6 Re1 O-O-O","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3 b4c3 d2c3 a5b6 e1g1 b8c6 f1e1 e8c8"},
  {"id":"qa25","n":["…Da5: Counter Fork","…Qa5: Counter Fork"],"s":"e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bd2 e6 Ne5 Qb6","m":"e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f3e5 a5b6"}
 ]}
];
const WHY={
 "e2e4":["Skandinavisch: Du greifst e4 sofort an und bestimmst selbst, welche Eröffnung gespielt wird.","The Scandinavian: you attack e4 at once and decide yourself which opening is played."],
 "e2e4 d7d5 e4e5":["Weiß schlägt nicht. Der Läufer kommt heraus, bevor …e6 ihn einsperrt.","White does not take. The bishop comes out before …e6 shuts it in."],
 "e2e4 d7d5 e4e5 c8f5 d2d4":["Stützt d5 und öffnet den Läufer f8. Dein anderer Läufer steht schon draußen.","Supports d5 and opens the f8 bishop. Your other bishop is already outside."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3":["Tausche die Läufer: Der Läufer d3 ist die beste weiße Angriffsfigur, und deine Bauern d5/e6 decken die weißen Felder selbst.","Trade bishops: the d3 bishop is White's best attacker, and your pawns on d5/e6 cover the light squares themselves."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3":["Hebel gegen d4, die Basis der weißen Bauernkette.","A lever against d4, the base of White's pawn chain."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 d3b5":["Decke das Schach mit Entwicklung. b7 darf Weiß nehmen: Dann schlägt dein Springer auf d4.","Block the check with development. White may take b7: then your knight takes on d4."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 d3b5 b8c6 b5b7":["Holt den Bauern zurück und droht …Sxc2+ mit Gabel auf König und Turm. Die weiße Dame steht abseits.","Wins the pawn back and threatens …Nxc2+ forking king and rook. White's queen is offside."],
 "e2e4 d7d5 e4d5":["Hole den Bauern sofort zurück. Die Dame wird zwar angegriffen, findet aber ein gutes Feld.","Take the pawn back at once. The queen gets attacked but finds a good square."],
 "e2e4 d7d5 e4d5 d8d5 b1c3":["Auf d6 bleibt die Dame aktiv, schaut auf d4 und macht d8 für den Turm frei.","On d6 the queen stays active, eyes d4 and leaves d8 free for the rook."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3":["Entwickelt den Springer auf sein bestes Feld; er kontrolliert e4 und d5.","Develops the knight to its best square; it controls e4 and d5."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4":["Nimmt den weißen Springern das Feld b5 und gibt der Dame den Rückzug nach c7.","Takes b5 away from White's knights and gives the queen a retreat to c7."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1e2":["Läufer heraus, bevor …e6 kommt. Er drückt auf den Springer f3, der d4 deckt.","Bishop out before …e6. It presses on the f3 knight, which defends d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1e2 c8g4 e1g1":["Festes Zentrum, und der Läufer f8 wird frei. Der Läufer g4 steht schon außerhalb der Bauern.","A firm centre, and the f8 bishop is freed. The g4 bishop is already outside the pawns."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1e2 c8g4 e1g1 e7e6 h2h3":["Tausche auf f3: kein Zeitverlust durch einen Rückzug, und ein Verteidiger von d4 verschwindet.","Trade on f3: no time lost on a retreat, and a defender of d4 disappears."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1e2 c8g4 e1g1 e7e6 h2h3 g4f3 e2f3":["Entwickelt den letzten Springer und deckt f6. Danach kommen …Le7 und die Rochade.","Develops the last knight and covers f6. Next come …Be7 and castling."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 g2g3":["Der Läufer nimmt die Diagonale nach b1, bevor …e6 kommt. Gegen g3 und Lg2 hätte er auf g4 wenig zu tun.","The bishop takes the diagonal towards b1 before …e6. Against g3 and Bg2 it would have little to do on g4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 g2g3 c8f5 c1f4":["Der Läufer greift die Dame an. Auf d8 steht sie sicher, und Weiß hat keinen weiteren Tempozug gegen sie.","The bishop attacks the queen. On d8 it is safe, and White has no further tempo move against it."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1e3":["Der Läufer geht aktiv nach f5, bevor …e6 ihn einsperrt.","The bishop goes actively to f5 before …e6 shuts it in."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1e3 c8f5 f1d3":["Tausche die Läufer: Weiß verliert seinen aktiven Läufer, dein Aufbau bleibt fest.","Trade bishops: White loses the active bishop, your set-up stays solid."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1e3 c8f5 f1d3 f5d3 d1d3":["Baut die feste Bauernstellung c6/e6 und öffnet den Läufer f8.","Builds the solid c6/e6 pawn set-up and opens the f8 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1e3 c8f5 f1d3 f5d3 d1d3 e7e6 e1g1":["Entwickelt den Läufer und macht die kurze Rochade bereit.","Develops the bishop and gets ready to castle short."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1c4":["Läufer heraus, bevor …e6 kommt. Er fesselt den Springer f3 an die Dame und erhöht den Druck auf d4.","Bishop out before …e6. It pins the f3 knight to the queen and adds pressure on d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1c4 c8g4 e1g1":["Sichert das Zentrum und versperrt dem Läufer c4 die Diagonale nach f7.","Secures the centre and blocks the c4 bishop's diagonal to f7."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1c4 c8g4 e1g1 e7e6 h2h3":["Schlage auf f3: Der Springer hat d4 gedeckt. Nimmt die Dame zurück, hängt der Bauer.","Take on f3: the knight defended d4. If the queen recaptures, the pawn hangs."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1c4 c8g4 e1g1 e7e6 h2h3 g4f3 d1f3":["Der Bauer d4 ist ungedeckt, nimm ihn. Die Dame greift dabei den Läufer c4 an.","The d4 pawn is undefended, take it. The queen also attacks the c4 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1c4 c8g4 e1g1 e7e6 h2h3 g4f3 d1f3 d6d4 c4b3":["Du hast einen Bauern mehr. Entwickle den Springer, er deckt f6; danach Läufer heraus und rochieren.","You are a pawn up. Develop the knight, it covers f6; then bishop out and castle."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1d3":["Läufer heraus mit Fesselung des Springers f3, der d4 deckt.","Bishop out, pinning the f3 knight, which defends d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1d3 c8g4 e1g1":["Entwickelt den zweiten Springer und deckt f6. Der Druck auf d4 bleibt.","Develops the second knight and covers f6. The pressure on d4 remains."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1d3 c8g4 e1g1 b8d7 h2h3":["Schlage auf f3: Mit dem Springer verschwindet der Verteidiger von d4.","Take on f3: with the knight the defender of d4 disappears."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 f1d3 c8g4 e1g1 b8d7 h2h3 g4f3 d1f3":["Der Bauer d4 ist ungedeckt, nimm ihn.","The d4 pawn is undefended, take it."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1g5":["Frage den Läufer sofort: tauschen oder zurück.","Question the bishop at once: trade or retreat."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1g5 h7h6 g5h4":["Läufer heraus mit Fesselung des Springers f3.","Bishop out, pinning the f3 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d4 c7c6 c1g5 h7h6 g5h4 c8g4 h4g3":["Der Läufer greift die Dame an. Sie geht nach d8, wo sie sicher steht.","The bishop attacks the queen. It goes to d8, where it is safe."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 c3b5":["Der Springer greift die Dame an. Auf d8 deckt sie c7, und der Springer wird gleich mit …a6 vertrieben.","The knight attacks the queen. On d8 it guards c7, and the knight is driven off with …a6 next."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 c3b5 d6d8 d2d4":["Vertreibt den Springer, bevor er zusammen mit Lf4 gegen c7 spielt.","Drives the knight away before it joins Bf4 against c7."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 c3b5 d6d8 d2d4 a7a6 b5c3":["Entwickelt mit Druck auf d4. Weiß hat mit dem Springer nur Zeit verloren.","Develops with pressure on d4. White has only lost time with the knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1c4":["Weiß hat d4 nicht gespielt: Der Springer geht aktiv nach c6, und die lange Rochade wird möglich.","White has not played d4: the knight goes actively to c6, and castling long becomes possible."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1c4 b8c6 d2d3":["Nimmt dem Springer c3 das Feld b5, von dem er die Dame angreifen würde.","Takes b5 away from the c3 knight, from where it would attack the queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1e2":["Der Springer geht aktiv nach c6 und nimmt d4 und e5 unter Kontrolle.","The knight goes actively to c6 and takes control of d4 and e5."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1e2 b8c6 d2d4":["Verhindert Sb5 mit Angriff auf die Dame. Danach kommt der Läufer heraus.","Stops Nb5 hitting the queen. After that the bishop comes out."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1e2 b8c6 d2d4 a7a6 e1g1":["Der Läufer geht auf die offene Diagonale. Mit der langen Rochade kommt später der Turm gegen d4.","The bishop takes the open diagonal. After castling long the rook will bear down on d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d3":["Weiß spielt zurückhaltend. Entwickle den Springer aktiv nach c6.","White plays quietly. Develop the knight actively to c6."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d3 b8c6 g2g3":["Fesselt den Springer f3 an die Dame und bereitet …Sd4 vor.","Pins the f3 knight to the queen and prepares …Nd4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 d2d3 b8c6 g2g3 c8g4 f1g2":["Der Springer greift den gefesselten Springer f3 ein zweites Mal an.","The knight attacks the pinned f3 knight a second time."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1b5":["Blockt das Schach mit Tempo: Der Läufer muss noch einmal ziehen, und c6 gehört ohnehin zu deinem Aufbau.","Blocks the check with tempo: the bishop must move again, and c6 belongs to your set-up anyway."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1b5 c7c6 b5a4":["Läufer heraus mit Fesselung des Springers f3.","Bishop out, pinning the f3 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 g1f3 g8f6 f1b5 c7c6 b5a4 c8g4 e1g1":["Entwickelt den zweiten Springer und deckt f6. Als Nächstes kommen …e6 und die Rochade.","Develops the second knight and covers f6. Next come …e6 and castling."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d4":["Entwickelt den Springer; er kontrolliert e4 und d5.","Develops the knight; it controls e4 and d5."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d4 g8f6 g2g3":["Der Läufer greift die Dame d1 an und gewinnt Zeit.","The bishop attacks the queen on d1 and gains time."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d4 g8f6 g2g3 c8g4 f2f3":["Der Läufer weicht nach f5. Weiß hat mit f3 seinem Springer g1 das beste Feld genommen.","The bishop steps back to f5. With f3 White has taken the best square from the g1 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d4 g8f6 g2g3 c8g4 f2f3 g4f5 c1f4":["Die Dame weicht mit Gegenangriff aus: Sie greift b2 und d4 an, und b2 ist ungedeckt.","The queen moves away with a counterattack: it hits b2 and d4, and b2 is undefended."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4":["Weiß hat d4 noch nicht gespielt: Der Springer geht nach c6 und kontrolliert d4 und e5.","White has not played d4 yet: the knight goes to c6 and controls d4 and e5."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 g1f3":["Entwickelt den zweiten Springer.","Develops the second knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 g1f3 g8f6 e1g1":["Fesselt den Springer f3 an die Dame.","Pins the f3 knight to the queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 g1f3 g8f6 e1g1 c8g4 h2h3":["Tausche auf f3: kein Zeitverlust, und du kannst sofort lang rochieren.","Trade on f3: no time lost, and you can castle long at once."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 g1f3 g8f6 e1g1 c8g4 h2h3 g4f3 d1f3":["Lange Rochade: Der König ist weg aus der Mitte, und der Turm steht sofort auf der d-Linie.","Castle long: the king leaves the centre, and the rook is on the d-file at once."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 d2d3":["Entwickelt den Springer. Weiß baut sich ruhig auf.","Develops the knight. White sets up quietly."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 d2d3 g8f6 g1f3":["Verhindert Sb5 gegen die Dame und macht …b5 gegen den Läufer c4 möglich.","Stops Nb5 against the queen and makes …b5 against the c4 bishop possible."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 f1c4 b8c6 d2d3 g8f6 g1f3 a7a6 e1g1":["Läufer heraus mit Fesselung des Springers f3.","Bishop out, pinning the f3 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5d6 d2d3":["Gegen den ruhigen Aufbau entwickelst du dich frei: Springer nach c6, dann …Sf6, …Lg4 und oft die lange Rochade.","Against the quiet set-up you develop freely: knight to c6, then …Nf6, …Bg4 and often castling long."],
 "e2e4 d7d5 e4d5 d8d5 g1f3":["Weiß greift die Dame nicht an. Nutze die Zeit: Läufer heraus, er fesselt den Springer f3.","White does not attack the queen. Use the time: bishop out, pinning the f3 knight."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2":["Entwickelt den Springer und bereitet die lange Rochade vor.","Develops the knight and prepares castling long."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 b1c3":["Die Dame ist angegriffen. Auf d7 deckt sie den Läufer g4 und macht die lange Rochade frei.","The queen is attacked. On d7 it protects the g4 bishop and clears the way for castling long."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 b1c3 d5d7 e1g1":["Rochiere auf die andere Seite: Der Turm steht auf der d-Linie, und deine Bauern am Königsflügel können vorgehen.","Castle on the other side: the rook is on the d-file, and your kingside pawns can advance."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 b1c3 d5d7 e1g1 e8c8 d2d3":["Nimmt Raum im Zentrum und öffnet den Läufer f8.","Takes space in the centre and opens the f8 bishop."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 b1c3 d5d7 e1g1 e8c8 d2d3 e7e5 c1e3":["Mit e5 und f5 hast du Raum am Königsflügel und bereitest …e4 oder …f4 vor.","With e5 and f5 you have space on the kingside and prepare …e4 or …f4."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 e1g1":["Sofort lang rochieren: Der König ist in Sicherheit, der Turm steht hinter der Dame auf der d-Linie.","Castle long at once: the king is safe, the rook stands behind the queen on the d-file."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 f1e2 b8c6 e1g1 e8c8 b1c3":["Die Dame weicht nach d7, deckt den Läufer g4 und überlässt dem Turm die d-Linie.","The queen steps to d7, protects the g4 bishop and leaves the d-file to the rook."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 b1c3":["Zwischenschach: Die Dame weicht mit Tempo aus, und Weiß muss das Schach decken.","An in-between check: the queen moves away with tempo, and White has to block."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 b1c3 d5e6 f1e2":["Schlage auf f3: Der Läufer e2 ist gefesselt, also muss der g-Bauer zurücknehmen. Weiß bekommt Doppelbauern.","Take on f3: the e2 bishop is pinned, so the g-pawn must recapture. White gets doubled pawns."],
 "e2e4 d7d5 e4d5 d8d5 g1f3 c8g4 b1c3 d5e6 f1e2 g4f3 g2f3":["Entwickelt und bereitet die lange Rochade vor. Die weißen Bauern am Königsflügel bleiben schwach.","Develops and prepares castling long. White's kingside pawns stay weak."],
 "e2e4 d7d5 e4d5 d8d5 d1f3":["Entwickle den Springer, er deckt die Dame. Tauscht Weiß, kommt er ins Zentrum.","Develop the knight, it protects the queen. If White trades, it lands in the centre."],
 "e2e4 d7d5 e4d5 d8d5 d1f3 g8f6 f3d5":["Nimm mit dem Springer zurück: Er steht zentral, und ohne Damen spielst du bequem.","Recapture with the knight: it is centralised, and without queens your game is easy."],
 "e2e4 d7d5 e4d5 d8d5 d1f3 g8f6 f3d5 f6d5 f1c4":["Der Springer ist angegriffen und weicht mit Tempo: Von b6 greift er den Läufer c4 an.","The knight is attacked and moves with tempo: from b6 it attacks the c4 bishop."],
 "e2e4 d7d5 e4d5 d8d5 d1f3 g8f6 f3d5 f6d5 f1c4 d5b6 c4b3":["Entwickelt den zweiten Springer; er kann über a5 oder d4 den Läufer b3 angreifen.","Develops the second knight; via a5 or d4 it can attack the b3 bishop."],
 "e2e4 d7d5 e4d5 d8d5 d2d4":["Schlage im Zentrum sofort zurück: e5 greift d4 an, und der Läufer f8 wird frei.","Hit back in the centre at once: e5 attacks d4, and the f8 bishop is freed."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 d4e5":["Tausche die Damen: Weiß muss mit dem König nehmen und verliert die Rochade.","Trade queens: White must recapture with the king and loses the right to castle."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 d4e5 d5d1 e1d1":["Entwickelt mit Angriff auf den Bauern e5, der ungedeckt ist.","Develops with an attack on the e5 pawn, which is undefended."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 d4e5 d5d1 e1d1 b8c6 f2f4":["Hebel gegen e5: Nimmt Weiß, kommt dein Springer mit Tempo heraus. Für den Bauern hast du schnelle Entwicklung gegen den König in der Mitte.","A lever against e5: if White takes, your knight comes out fast. For the pawn you get quick development against the king in the centre."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3":["Die Dame ist angegriffen und nimmt den Bauern d4. Den Damentausch kannst du zulassen.","The queen is attacked and takes the d4 pawn. You can allow the queen trade."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3 d5d4 d1d4":["Nimm zurück. Du hast einen Bauern mehr; Weiß will ihn mit Sb5 zurückholen.","Recapture. You are a pawn up; White wants it back with Nb5."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3 d5d4 d1d4 e5d4 c3b5":["Zwischenschach: Der Läufer entwickelt sich mit Tempo, bevor du c7 deckst.","An in-between check: the bishop develops with tempo before you cover c7."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3 d5d4 d1d4 e5d4 c3b5 f8b4 c1d2":["Tausche mit Schach; der weiße König muss nach d2.","Trade with check; White's king has to go to d2."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3 d5d4 d1d4 e5d4 c3b5 f8b4 c1d2 b4d2 e1d2":["Der König deckt c7 gegen die Gabel Sxc7+. Ohne Damen steht er in der Mitte sicher.","The king guards c7 against the fork Nxc7+. Without queens it is safe in the centre."],
 "e2e4 d7d5 e4d5 d8d5 d2d4 e7e5 b1c3 d5d4 d1d4 e5d4 c3b5 f8b4 c1d2 b4d2 e1d2 e8d8 b5d4":["Weiß hat den Bauern zurück. Entwickle den Springer; das Endspiel ist ausgeglichen.","White has the pawn back. Develop the knight; the endgame is level."],
 "e2e4 d7d5 e4d5 d8d5 c2c4":["Schach auf e4: Weiß muss dazwischenziehen, und du bestimmst, wie die Damen getauscht werden.","Check on e4: White has to block, and you decide how the queens come off."],
 "e2e4 d7d5 e4d5 d8d5 c2c4 d5e4 d1e2":["Tausche die Damen. Mit c4 hat Weiß das Feld d4 für immer geschwächt.","Trade queens. With c4 White has weakened the d4 square for good."],
 "e2e4 d7d5 e4d5 d8d5 c2c4 d5e4 d1e2 e4e2 f1e2":["Der Springer zielt auf die Felder d4 und b4.","The knight aims at the squares d4 and b4."],
 "e2e4 d7d5 b1c3":["Schiebe vorbei mit Tempo: Der Springer muss ziehen, und du gewinnst Raum.","Push past with tempo: the knight has to move, and you gain space."],
 "e2e4 d7d5 b1c3 d5d4 c3e2":["Stützt d4 und baut ein breites Zentrum.","Supports d4 and builds a broad centre."],
 "e2e4 d7d5 b1c3 d5d4 c3e2 e7e5 d2d3":["Noch ein Bauer zur Stütze von d4. Du hast deutlich mehr Raum.","One more pawn to support d4. You have clearly more space."],
 "e2e4 d7d5 b1c3 d5d4 c3e2 e7e5 d2d3 c7c5 f2f4":["Entwickelt und deckt e5 gegen den Hebel f4.","Develops and covers e5 against the f4 lever."],
 "e2e4 d7d5 b1c3 d5d4 c3e2 e7e5 d2d3 c7c5 f2f4 b8c6 g1f3":["Deckt e5 noch einmal und bereitet die Rochade vor.","Covers e5 once more and prepares castling."],
 "e2e4 d7d5 b1c3 d5d4 c3d5":["Stützt d4. Der Springer d5 steht ohne Halt und wird gleich angegriffen.","Supports d4. The d5 knight has no support and is attacked next."],
 "e2e4 d7d5 b1c3 d5d4 c3d5 e7e5 g1f3":["Greift den Springer an: Er hat kein sicheres Feld mehr, jedes Rückzugsfeld ist gedeckt.","Attacks the knight: it has no safe square left, every retreat is covered."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3":["Hebel gegen d4, die Basis der weißen Bauernkette.","A lever against d4, the base of White's pawn chain."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 c2c3":["Entwickelt und erhöht den Druck auf d4.","Develops and adds pressure on d4."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 c2c3 b8c6 f1b5":["Die Dame greift den Läufer b5 an: Weiß muss tauschen oder zurück. b6 ist ihr typisches Feld gegen die Kette d4/e5.","The queen attacks the b5 bishop: White must trade or retreat. b6 is its typical square against the d4/e5 chain."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 c2c3 b8c6 f1b5 d8b6 b5c6":["Nimm mit dem Bauern zurück: Er stützt d5, und du hast das Läuferpaar.","Recapture with the pawn: it supports d5, and you have the bishop pair."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 f1b5":["Decke das Schach mit dem Springer. Gleich fragt …a6 den Läufer.","Block the check with the knight. Next …a6 questions the bishop."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 g1f3 c7c5 f1b5 b8d7 e1g1":["Fragt den Läufer: Tauscht er auf d7, hast du das Läuferpaar.","Questions the bishop: if it trades on d7, you have the bishop pair."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 c2c3":["Entwickelt mit Druck auf d4.","Develops with pressure on d4."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 c2c3 b8c6 g1f3":["Turm auf die c-Linie, die sich nach …cxd4 öffnet.","Rook to the c-file, which opens after …cxd4."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 c2c3 b8c6 g1f3 a8c8 e1g1":["Öffnet die c-Linie für den Turm.","Opens the c-file for the rook."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 c2c3 b8c6 g1f3 a8c8 e1g1 c5d4 c3d4":["Der Springer greift die Dame d3 an und zielt auf c2.","The knight attacks the queen on d3 and aims at c2."],
 "e2e4 d7d5 e4e5 c8f5 d2d4 e7e6 f1d3 f5d3 d1d3 c7c5 c2c3 b8c6 g1f3 a8c8 e1g1 c5d4 c3d4 c6b4 d3b5":["Decke das Schach mit der Dame und biete den Tausch an. Dein Springer und dein Turm stehen aktiv, …Sc2 liegt in der Luft.","Block the check with the queen and offer the trade. Your knight and rook are active, …Nc2 is in the air."],
 "e2e4 d7d5 e4e5 c8f5 g1f3":["Stützt d5 und öffnet den Läufer f8. Der Läufer f5 steht schon draußen.","Supports d5 and opens the f8 bishop. The f5 bishop is already outside."],
 "e2e4 d7d5 e4e5 c8f5 g1f3 e7e6 d2d4":["Hebel gegen d4, die Basis der weißen Bauernkette.","A lever against d4, the base of White's pawn chain."],
 "e2e4 d7d5 e4e5 c8f5 g1f3 e7e6 d2d4 c7c5 c2c3":["Entwickelt und erhöht den Druck auf d4.","Develops and adds pressure on d4."],
 "e2e4 d7d5 g1f3":["Nimm den Bauern: Der Springer muss ein zweites Mal ziehen, um ihn zurückzuholen.","Take the pawn: the knight has to move a second time to win it back."],
 "e2e4 d7d5 g1f3 d5e4 f3g5":["Gib e4 zurück und nimm dafür das Zentrum. Die Dame greift jetzt den Springer g5 an.","Give e4 back and take the centre instead. The queen now attacks the g5 knight."],
 "e2e4 d7d5 g1f3 d5e4 f3g5 e7e5 g5e4":["Vertreibt den Springer mit Tempo und baut das Bauernzentrum e5/f5.","Drives the knight away with tempo and builds the e5/f5 pawn centre."]
};
// reasons of the …Qa5 set; where a set has none of its own for a position, WHY above is used
const WHY_QA5={
 "e2e4 d7d5 e4d5 d8d5 b1c3":["Auf a5 ist die Dame vor den Springern sicher. Spielt Weiß d4, ist der Springer c3 an den König gefesselt.","On a5 the queen is safe from the knights. If White plays d4, the c3 knight is pinned to the king."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3":["Entwickelt den Springer; er kontrolliert e4 und d5.","Develops the knight; it controls e4 and d5."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4":["Weiß hat d4 nicht gespielt: Der Springer geht aktiv nach c6, und die lange Rochade wird möglich.","White has not played d4: the knight goes actively to c6, and castling long becomes possible."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4 b8c6 d2d3":["Läufer heraus: Er fesselt den Springer f3 an die Dame.","Bishop out: it pins the f3 knight to the queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4 b8c6 d2d3 c8g4 c1d2":["Der Läufer d2 steht jetzt hinter dem Springer c3: Zieht der Springer, ist deine Dame angegriffen. Sie geht vorher nach h5, hinter den Läufer g4.","The d2 bishop now stands behind the c3 knight: if the knight moves, your queen is attacked. It leaves first, to h5 behind the g4 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4 b8c6 d2d3 c8g4 c1d2 a5h5 h2h3":["Der Läufer bleibt stehen: Nimmt der h-Bauer ihn, schlägt deine Dame den Turm h1. Der Springer greift f3 ein zweites Mal an.","The bishop stays: if the h-pawn takes it, your queen takes the rook on h1. The knight attacks f3 a second time."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 g1f3 g8f6 f1c4 b8c6 e1g1":["Läufer heraus: Er fesselt den Springer f3 an die Dame.","Bishop out: it pins the f3 knight to the queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4":["Entwickelt den Springer; er kontrolliert e4 und d5.","Develops the knight; it controls e4 and d5."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4 g8f6 d2d3":["Der Läufer kommt mit Tempo heraus: Er greift die Dame d1 an.","The bishop comes out with tempo: it attacks the queen on d1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4 g8f6 d2d3 c8g4 g1f3":["Versperrt dem Läufer c4 die Diagonale nach f7 und öffnet deinen Läufer f8.","Blocks the c4 bishop's diagonal to f7 and opens your f8 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4 g8f6 d2d3 c8g4 g1f3 e7e6 c1d2":["Zieht der Springer c3, greift der Läufer d2 deine Dame an. Sie geht vorher nach h5, hinter den Läufer g4.","If the c3 knight moves, the d2 bishop attacks your queen. It leaves first, to h5 behind the g4 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 f1c4 g8f6 d2d3 c8g4 f2f3":["Der Läufer ist angegriffen und geht nach d7 zurück. Weiß hat mit f3 seinem Springer g1 das beste Feld genommen.","The bishop is attacked and drops back to d7. With f3 White has taken the best square from the g1 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4":["Entwickelt den Springer; er kontrolliert e4 und d5. Der Springer c3 ist jetzt gefesselt.","Develops the knight; it controls e4 and d5. The c3 knight is pinned now."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3":["Der Läufer kommt heraus, bevor …e6 ihn einsperrt.","The bishop comes out before …e6 shuts it in."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2":["Öffnet den Läufer f8 und bereitet die Rochade vor. Achtung: Zieht der Springer c3, greift der Läufer d2 deine Dame an.","Opens the f8 bishop and prepares castling. Careful: if the c3 knight moves, the d2 bishop attacks your queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4":["Die Dame ist vom Läufer d2 angegriffen. Auf b6 steht sie sicher und greift b2 an, der ungedeckt ist.","The queen is attacked by the d2 bishop. On b6 it is safe and attacks b2, which is undefended."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6":["Nimm mit dem g-Bauern zurück, nur er kann es. Die offene g-Linie gehört später deinem Turm.","Recapture with the g-pawn, only it can. The open g-file will belong to your rook later."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 c2c3":["b2 ist immer noch ungedeckt, nimm ihn. Auf Tb1 hast du …Dxb1, weil dein Läufer f5 auf b1 schaut.","b2 is still undefended, take it. Against Rb1 you have …Qxb1, because your f5 bishop looks at b1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 c2c3 b6b2 a1b1":["Schlage den Turm: Nimmt Weiß die Dame, nimmt dein Läufer f5 die weiße Dame.","Take the rook: if White takes the queen, your f5 bishop takes White's queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 c2c3 b6b2 a1b1 b2b1 d1b1":["Nimm die Dame zurück. Du hast einen Turm und einen Bauern mehr.","Take the queen back. You are a rook and a pawn up."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 d2c3":["Weiß hat b2 gedeckt. Entwickle den Springer und bereite die lange Rochade vor.","White has covered b2. Develop the knight and prepare castling long."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 d2c3 b8c6 f1d3":["Tausche die Läufer: Ein Rückzug kostet Zeit, und Weiß verliert seinen aktiven Läufer.","Trade bishops: a retreat costs time, and White loses the active bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 c3e4 a5b6 e4f6 g7f6 d2c3 b8c6 f1d3 f5d3 d1d3":["Lange Rochade: Der König ist in Sicherheit, und die Türme bekommen die d- und die g-Linie.","Castle long: the king is safe, and the rooks get the d-file and the g-file."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f3e5":["Die Dame verlässt die Diagonale des Läufers d2 und greift b2 und d4 zugleich an. Beide Bauern sind ungedeckt.","The queen leaves the d2 bishop's diagonal and attacks b2 and d4 at once. Both pawns are undefended."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4":["Entwickelt den letzten Läufer mit Druck auf den Springer c3 und macht die Rochade frei.","Develops the last bishop with pressure on the c3 knight and clears the way for castling."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3":["Der Läufer ist angegriffen. Tausche ihn gegen den Springer, ein Rückzug würde Zeit kosten.","The bishop is attacked. Trade it for the knight, a retreat would cost time."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3 b4c3 d2c3":["Die Dame ist angegriffen und geht nach b6. Von dort schaut sie auf d4 und b2.","The queen is attacked and goes to b6. From there it eyes d4 and b2."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3 b4c3 d2c3 a5b6 e1g1":["Entwickelt mit Druck auf d4 und bereitet die lange Rochade vor.","Develops with pressure on d4 and prepares castling long."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3 b4c3 d2c3 a5b6 e1g1 b8c6 d4d5":["Rochiere lang: Der Turm steht der weißen Dame gegenüber. Schlägt der Bauer d5 jetzt etwas, nimmt dein Turm die Dame d1.","Castle long: the rook faces White's queen. If the d5 pawn takes anything now, your rook takes the queen on d1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 c1d2 e7e6 f1c4 f8b4 a2a3 b4c3 d2c3 a5b6 e1g1 b8c6 f1e1":["Lange Rochade: Der König ist in Sicherheit, und der Turm drückt auf der d-Linie gegen d4.","Castle long: the king is safe, and the rook presses on the d-file against d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1d3":["Tausche die Läufer: Ein Rückzug kostet Zeit, und Weiß verliert seinen aktiven Läufer.","Trade bishops: a retreat costs time, and White loses the active bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1d3 f5d3 d1d3":["Baut das feste Zentrum und öffnet den Läufer f8.","Builds the firm centre and opens the f8 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1d3 f5d3 d1d3 e7e6 e1g1":["Entwickelt den Läufer und macht die kurze Rochade bereit.","Develops the bishop and gets ready to castle short."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1d3 f5d3 d1d3 e7e6 e1g1 f8e7 c1d2":["Bring den König in Sicherheit. Die Dame hat danach noch Felder, falls der Springer c3 abzieht.","Get the king safe. The queen still has squares afterwards if the c3 knight moves away."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1d3 f5d3 d1d3 e7e6 e1g1 f8e7 c1d2 e8g8 c3e4":["Die Dame ist vom Läufer d2 angegriffen. Auf a6 bietet sie den Damentausch an.","The queen is attacked by the d2 bishop. On a6 it offers the queen trade."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1c4":["Versperrt dem Läufer c4 die Diagonale nach f7 und öffnet deinen Läufer f8.","Blocks the c4 bishop's diagonal to f7 and opens your f8 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1c4 e7e6 e1g1":["Gibt der Dame den Rückzug nach c7 oder d8 und nimmt den weißen Springern die Felder b5 und d5.","Gives the queen a retreat to c7 or d8 and takes b5 and d5 away from White's knights."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1e2":["Festes Zentrum, und der Läufer f8 wird frei. Der Läufer f5 steht schon außerhalb der Bauern.","A firm centre, and the f8 bishop is freed. The f5 bishop is already outside the pawns."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 g1f3 c8f5 f1e2 e7e6 e1g1":["Gibt der Dame den Rückzug nach c7 oder d8 und nimmt den weißen Springern die Felder b5 und d5.","Gives the queen a retreat to c7 or d8 and takes b5 and d5 away from White's knights."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2":["Der Läufer kommt mit Tempo heraus: Er greift die Dame d1 an.","The bishop comes out with tempo: it attacks the queen on d1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f2f3":["Der Läufer ist angegriffen und geht nach d7 zurück. Weiß hat mit f3 seinem Springer g1 das beste Feld genommen.","The bishop is attacked and drops back to d7. With f3 White has taken the best square from the g1 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f2f3 g4d7 f1c4":["Die Dame verlässt die Diagonale des Läufers d2 und greift b2 und d4 zugleich an. Beide Bauern sind ungedeckt.","The queen leaves the d2 bishop's diagonal and attacks b2 and d4 at once. Both pawns are undefended."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f2f3 g4d7 f1c4 a5b6 a1b1":["Weiß hat b2 gedeckt, d4 nicht: Der Läufer d2 steht der weißen Dame im Weg. Nimm den Bauern; die Dame greift dabei den Läufer c4 an.","White has covered b2 but not d4: the d2 bishop is in the way of White's queen. Take the pawn; the queen also attacks the c4 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f2f3 g4d7 f1c4 a5b6 g1e2":["Weiß hat d4 gedeckt. b2 lässt du stehen: Nach …Dxb2 käme Tb1 mit Angriff auf die Dame und dann auf b7. Spiele e6 und entwickle dich.","White has covered d4. Leave b2 alone: after …Qxb2 comes Rb1 hitting the queen and then b7. Play e6 and develop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 f1e2":["Tausche die Läufer: Ein Rückzug kostet Zeit, und mit weniger Figuren hat Weiß weniger Angriff.","Trade bishops: a retreat costs time, and with fewer pieces White has less attack."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3":["Die Dame verlässt die Diagonale des Läufers d2, deckt den Läufer g4 und schaut auf c2.","The queen leaves the d2 bishop's diagonal, protects the g4 bishop and eyes c2."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1e2":["Entwickelt mit Druck auf d4 und bereitet die lange Rochade vor.","Develops with pressure on d4 and prepares castling long."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3":["Deine Dame ist angegriffen. Schlage zuerst auf f3: Damit ist auch die weiße Dame angegriffen.","Your queen is attacked. Take on f3 first: now White's queen is attacked too."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 d1f3":["Tausche die Damen: Weiß muss mit dem g-Bauern zurücknehmen und bekommt Doppelbauern.","Trade queens: White must recapture with the g-pawn and gets doubled pawns."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 d1f3 f5f3 g2f3":["Entwickelt mit Angriff auf d4, der ungedeckt ist.","Develops with an attack on d4, which is undefended."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 d3f5":["Weiß hat deine Dame genommen, du nimmst seine. Der Tausch ist ausgeglichen.","White has taken your queen, you take his. The trade is even."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 d3f5 f3d1 a1d1":["Greift den Läufer f5 an und öffnet deinen Läufer f8.","Attacks the f5 bishop and opens your f8 bishop."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1d2 c8g4 g1f3 a5f5 f1d3 g4f3 g2f3":["Die Dame ist noch angegriffen. Von d7 greift sie d4 an, der ungedeckt ist; Weiß hat Doppelbauern.","The queen is still attacked. From d7 it attacks d4, which is undefended; White has doubled pawns."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1d3":["Der Läufer d3 steht der weißen Dame im Weg: d4 ist ungedeckt, und dein Springer greift ihn sofort an.","The d3 bishop is in the way of White's queen: d4 is undefended, and your knight attacks it at once."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1d3 b8c6 g1f3":["Fesselt den Springer f3, den einzigen Verteidiger von d4.","Pins the f3 knight, the only defender of d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1d3 b8c6 g1e2":["Fesselt den Springer e2, den einzigen Verteidiger von d4, an die Dame.","Pins the e2 knight, the only defender of d4, to the queen."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1d3 b8c6 g1e2 c8g4 f2f3":["Der Läufer weicht nach f5 und bietet den Tausch an. Mit f3 hat Weiß das Feld e3 geschwächt.","The bishop steps back to f5 and offers the trade. With f3 White has weakened the e3 square."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4":["Der Läufer kommt mit Tempo heraus: Er greift die Dame d1 an.","The bishop comes out with tempo: it attacks the queen on d1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 f2f3":["Der Läufer ist angegriffen und geht nach d7 zurück. Weiß hat mit f3 seinem Springer g1 das beste Feld genommen.","The bishop is attacked and drops back to d7. With f3 White has taken the best square from the g1 knight."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 g1f3":["Entwickelt mit Druck auf d4; der Springer f3, der ihn deckt, ist gefesselt.","Develops with pressure on d4; the f3 knight defending it is pinned."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 g1f3 b8c6 h2h3":["Der Läufer bleibt stehen: Nimmt der h-Bauer ihn, schlägt deine Dame den Turm h1.","The bishop stays: if the h-pawn takes it, your queen takes the rook on h1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 g1f3 b8c6 h2h3 a5h5 c4e2":["Lange Rochade: Der König ist in Sicherheit, und der Turm drückt auf der d-Linie gegen d4.","Castle long: the king is safe, and the rook presses on the d-file against d4."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 g1f3 b8c6 h2h3 a5h5 c4e2 e8c8 c1e3":["Schlag im Zentrum: Nimmt der Bauer d4 auf e5, schlägt dein Turm die Dame d1.","Strike in the centre: if the d4 pawn takes on e5, your rook takes the queen on d1."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 f1c4 c8g4 g1f3 b8c6 h2h3 a5h5 c4e2 e8c8 c1e3 e7e5 d4d5":["Fesselt den Springer c3 an den König. Der Bauer d5 verliert damit einen Verteidiger.","Pins the c3 knight to the king. The d5 pawn loses a defender."],
 "e2e4 d7d5 e4d5 d8d5 b1c3 d5a5 d2d4 g8f6 c1f4":["Dein Läufer kommt ebenfalls heraus, bevor …e6 ihn einsperrt, und schaut auf c2.","Your bishop comes out as well before …e6 shuts it in, and eyes c2."]
};
REPS[1].why=WHY_QA5;
const ALL=[]; REPS.forEach(r=>r.lines.forEach((l,i)=>ALL.push({id:'ln-'+l.id, src:'line', fen:START, moves:l.m.split(' '), premove:r.side==='b', name:(i+1)+'. '+l.n[L], no:i+1, theme:r.n[L], set:'Opening lines', rating:0, ln:l, rep:r})));
const byId={}; ALL.forEach(p=>byId[p.id]=p);
function Z(){ const s=prog.lines||(prog.lines={}); s.st=s.st||{}; s.log=s.log||[]; s.seq=s.seq||0; s.view=['plan','known','free'].includes(s.view)?s.view:'plan'; s.exp=['after','before','off'].includes(s.exp)?s.exp:'after'; s.rep=REPS.some(r=>r.key===s.rep)?s.rep:REPS[0].key; return s; }
const POOL=()=>{ const k=Z().rep; return ALL.filter(p=>p.rep.key===k); };            // the lines of the chosen set; sets are never mixed
const SETS=()=>{ const k=Z().rep; return REPS.filter(r=>r.key===k); };
const addDays=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const daysTo=d=>Math.max(0,Math.round((Date.parse(d)-Date.parse(today()))/864e5));
function txt(p){ return p.ln.s.split(' ').map((t,i)=>{ const m=L?t:t.replace(/[KQRBN]/g,c=>({K:'K',Q:'D',R:'T',B:'L',N:'S'}[c])); return i%2===0?(i/2+1)+'.'+m:m; }).join(' '); }
const san=(p,i)=>{ const t=p.ln.s.split(' ')[i]||''; return L?t:t.replace(/[KQRBN]/g,c=>({K:'K',Q:'D',R:'T',B:'L',N:'S'}[c])); };
const lbl=(p,i)=>(Math.floor(i/2)+1)+(i%2?'…':'.')+san(p,i);
const why=(p,i)=>{ const k=p.moves.slice(0,i).join(' '), w=(p.rep.why&&p.rep.why[k])||WHY[k]; return w?w[L]:''; };
const vno=p=>T('Variante ','Line ')+p.no+' · ';
let guided=false, freeRun=false, helped=false, one=null, single=false;
const aidNow=()=>!!cur&&(guided||Z().exp==='before'||(freeRun&&!Z().st[cur.id]));   // the move to play is shown
function counts(){ const st=Z().st, td=today(), ALL=POOL(); let seen=0, done=0, newTd=0, can=0, wrong=0, due=0; for(const p of ALL){ const s=st[p.id]; if(!s) continue; seen++; if(s.first===td) newTd++; if(s.done){ done++; if(s.due<=td) due++; continue; } if(s.bad) wrong++; else if(s.okDay!==td) can++; }
  return {all:ALL.length, seen, done, newTd, can, wrong, due, open:seen-done, fresh:ALL.length-seen}; }
// order: 1. lines with a mistake, once GAP others were played · 2. rhythm of reviews that are due, lines that can gain a day today, and new lines · 3. remaining lines with a mistake
function lnPick(){ const z=Z(), st=z.st, td=today(), name=T('Skandinavisch','Scandinavian');
  if(one&&one.rep.key!==z.rep) z.rep=one.rep.key;
  const ALL=POOL();
  single=false; if(one){ const p=one; one=null; single=true; if(z.view==='free') z.free=ALL.indexOf(p); queueKind=name+' · '+(z.view==='free'?T('frei üben ','free practice ')+(ALL.indexOf(p)+1)+'/'+ALL.length:T('selbst gewählt','your choice')); return p; }
  if(z.view==='free'){ const i=(z.free||0)%ALL.length; queueKind=name+' · '+T('frei üben ','free practice ')+(i+1)+'/'+ALL.length; return ALL[i]; }
  const notCur=a=>{ const b=a.filter(p=>!cur||p.id!==cur.id); return b.length?b:a; }, byLast=(a,b)=>(st[a.id].last||0)-(st[b.id].last||0);
  const live=ALL.filter(p=>st[p.id]&&!st[p.id].done);
  const wrongDue=live.filter(p=>st[p.id].bad&&z.seq-(st[p.id].last||0)>=LN.GAP).sort(byLast);
  if(wrongDue.length){ queueKind=name+' · '+T('🔁 nach Fehler','🔁 after a mistake'); return notCur(wrongDue)[0]; }
  const rev=ALL.filter(p=>st[p.id]&&st[p.id].done&&st[p.id].due<=td).sort(byLast), fade=live.filter(p=>!st[p.id].bad&&st[p.id].okDay!==td).sort(byLast);
  const known=z.view==='known', c=counts(), fresh=(!known&&c.newTd<LN.NEW_DAY&&live.length<LN.WIP)?ALL.filter(p=>!st[p.id]):[];
  const k=(z.slot=(z.slot||0)+1)%3, order=k===0?['N','R','F']:['R','F','N'];
  for(const g of order){ if(g==='R'&&rev.length){ queueKind=name+' · '+T('Wiederholung','review'); return notCur(rev)[0]; }
    if(g==='F'&&fade.length){ queueKind=name+' · '+fade.length+T(' können heute einen Tag gutmachen',' can gain a day today'); return notCur(fade)[0]; }
    if(g==='N'&&fresh.length){ queueKind=name+' · '+T('neue Linie','new line'); return fresh[0]; } }
  const wrong=live.filter(p=>st[p.id].bad).sort(byLast); if(wrong.length){ queueKind=name+' · '+T('🔁 nach Fehler','🔁 after a mistake'); return notCur(wrong)[0]; }
  if(known){ const seen=ALL.filter(p=>st[p.id]).sort(byLast); if(seen.length){ queueKind=name+' · '+T('nur bekannte Linien','known lines only'); return notCur(seen)[0]; } }
  queueKind=name+' · '+T('für heute erledigt','done for today'); return null; }
function lnResult(o){ const z=Z(), st=z.st, td=today(), id=cur.id; if(o.skip) return;
  const ALL=POOL();
  if(freeRun){ if(z.view==='free'&&ALL[(z.free||0)%ALL.length]===cur) z.free=((z.free||0)+1)%ALL.length; saveProg(); return; }
  const good=!!o.ok&&!o.hint&&!o.reveal; z.seq++; const s=st[id]||(st[id]={n:0,ok:0,okDay:'',first:td}); s.n++; s.last=z.seq;
  z.log.push([td,id,helped?2:good?1:0]); if(z.log.length>3000) z.log.splice(0,z.log.length-3000);
  if(helped){ saveProg(); return; }                                              // a run with the moves shown does not count as a clean day
  if(!good){ s.ok=0; s.okDay=''; s.bad=true; if(s.done){ s.done=false; s.rv=0; delete s.due; toast(T('Zurück in den Umlauf','Back into rotation')); } }
  else { s.bad=false;
    if(s.done){ s.rv=(s.rv||0)+1; s.due=addDays(td,LN.REVIEW[Math.min(s.rv,LN.REVIEW.length-1)]); }
    else if(s.okDay!==td){ s.ok++; s.okDay=td; if(s.ok>=LN.NEED){ s.done=true; s.rv=0; s.due=addDays(td,LN.REVIEW[0]); toast(T('Linie sitzt ✓','Line sits ✓')); if(typeof xpAdd==='function'&&typeof XP!=='undefined'&&XP.own) xpAdd('line',XP.own); } } }
  saveProg(); }
function lnStatus(p){ const z=Z(), s=z.st[p.id], td=today(), i=p.moves.length-1, w=z.exp!=='off'?why(p,i):'', pre=vno(p)+(w?lbl(p,i)+': '+w+' · ':'');
  if(freeRun) return pre+T('Ohne Wertung','Not scored');
  if(!s) return pre+txt(p);
  if(guided) return pre+T('Kennengelernt. Sie kommt gleich noch einmal, dann aus dem Kopf.','Seen once. It comes back in a moment, then from memory.');
  if(helped) return pre+T('Mit Erklärung vorab gespielt: zählt nicht als sauberer Tag.','Played with the reason shown first: does not count as a clean day.');
  return pre+lnStatus2(p,s,td); }
function lnStatus2(p,s,td){
  if(s.done) return T('Sitzt ✓ · Wiederholung in ','Sits ✓ · review in ')+daysTo(s.due)+T(' Tagen',' days');
  if(s.bad) return T('Mit Fehler oder Tipp: Sie kommt gleich wieder, der Zähler steht wieder bei 0/','With a mistake or a hint: it comes back in a moment, the count is back at 0/')+LN.NEED+' · '+txt(p);
  return s.ok+'/'+LN.NEED+T(' Tagen sauber',' days clean')+(s.okDay===td?T(' · zählt erst morgen wieder',' · counts again tomorrow'):''); }
function lnMark(p){ const s=Z().st[p.id]; if(!s) return T('neu','new'); if(s.done) return '✓ '+T('sitzt','sits'); return '●'.repeat(s.ok)+'○'.repeat(Math.max(0,LN.NEED-s.ok))+(s.bad?' 🔁':''); }
function lnListHtml(){ return SETS().map(r=>'<h4>'+esc(r.n[L])+'</h4>'+ALL.filter(p=>p.rep===r).map(p=>'<div class="r" data-id="'+p.id+'"><span>'+esc(p.name)+'</span><span>'+lnMark(p)+'</span></div>').join('')).join(''); }
// ---------- hooks into the trainer ----------
{ const m=$('mode'); if(m&&![...m.options].some(o=>o.value===M)){ const o=document.createElement('option'); o.value=M; o.textContent='♜ '+T('Skandinavisch (Eröffnungslinien Zug für Zug nachspielen)','Scandinavian (replay the opening lines move by move)'); const a=[...m.options].find(x=>x.value==='jobava')||[...m.options].find(x=>x.value==='theory')||[...m.options].find(x=>x.value==='safe')||[...m.options].find(x=>x.value==='own'); a?a.after(o):m.appendChild(o); } }
{ const css=document.createElement('style'); css.textContent='.lnList{margin-top:8px}.lnList h4{margin:10px 0 4px;font-size:14px}.lnList div.r{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:14px;cursor:pointer}.lnList div.r span:last-child{white-space:nowrap;opacity:.8}'; document.head.appendChild(css); }
{ const f=pick; pick=function(){ return $('mode').value===M ? lnPick() : f(); }; }
{ const f=addMiss; addMiss=function(id){ if(byId[id]) return; f(id); }; }                                // lines stay out of the Blunder Pile
{ const f=logEvent; logEvent=function(o){ f(o); if(cur&&cur.src==='line') lnResult(o); }; }
{ const f=announce; announce=function(){ f(); if(!cur||cur.src!=='line'||solved) return; const n=cur.premove?Math.floor(line.length/2):Math.ceil(line.length/2), k=cur.premove?(ply+1)/2:ply/2+1;
    const fresh=freeRun&&!Z().st[cur.id];
    const z=Z(), cnt=T('Zug ','move ')+k+'/'+n, j=ply-2, back=z.exp!=='off'&&j>=0?why(cur,j):'';
    if(aidNow()){ const w=why(cur,ply); $('sub').textContent=vno(cur)+(guided&&ply<2?T('Neue Linie. ','New line. '):fresh&&ply<2?T('Noch nicht gelernt. ','Not learned yet. '):'')+T('Spiele ','Play ')+lbl(cur,ply)+(w?': '+w:'')+' · '+cnt; }
    else $('sub').textContent=vno(cur)+(back?lbl(cur,j)+': '+back:T('Spiele den Zug aus deinem Repertoire','Play the move from your repertoire'))+' · '+cnt; }; }
{ const f=tryMove; tryMove=function(uci){ const mine=cur&&cur.src==='line'&&ply<line.length, ex=mine?line[ply]:'', off=mine&&uci!==ex&&uci+'q'!==ex; const r=f(uci);
    if(off) $('sub').textContent=vno(cur)+T('Das ist nicht der Zug aus deinem Repertoire. Versuch es nochmal.','That is not the move from your repertoire. Try again.')+(aidNow()?' '+T('Gesucht: ','Wanted: ')+lbl(cur,ply):''); return r; }; }
{ const f=finish; finish=function(){ if(!(cur&&cur.src==='line')) return f(); const my=cur, ag=settings.autoGrade, d=today(), nw=(prog.days[d]||{}).new; settings.autoGrade='auto'; try{ f(); } finally { settings.autoGrade=ag; }
    if(prog.days[d]) prog.days[d].new=nw||0; delete prog.cards[my.id];                                    // not a card of the spaced-repetition mode
    if(typeof updateStats==='function') updateStats(); $('sub').textContent=lnStatus(my); saveProg(); renderHud(); }; }
{ const f=finishAfterReveal; finishAfterReveal=function(){ f(); if(cur&&cur.src==='line'){ delete prog.cards[cur.id]; $('sub').textContent=lnStatus(cur); saveProg(); renderHud(); } }; }
{ const f=load; load=function(p){ const m=$('mode').value, mine=!!(p&&p.src==='line'); if(mine){ const z=Z(); freeRun=z.view==='free'; guided=!freeRun&&!z.st[p.id]; helped=!freeRun&&(guided||z.exp==='before'); } else { guided=false; freeRun=false; helped=false; }
    f(p); if(mine) $('meta').innerHTML='<span>'+esc(queueKind)+'</span><span>'+esc(p.name)+'</span>';
    if(!p&&m===M&&Z().view==='known'){ setMsg(T('Noch keine bekannten Linien','No known lines yet'), T('Hier kommen nur Linien, die du schon einmal gespielt hast. Stelle unten auf „Tagesplan“ oder wähle selbst eine Linie.','Only lines you have already played come here. Switch to "Daily plan" below or choose a line yourself.')); }
    else if(!p&&m===M){ const c=counts(); setMsg(T('Skandinavisch: für heute erledigt ✓','Scandinavian: done for today ✓'), c.fresh?T('Morgen kommen die nächsten Linien dazu. Wer weiterspielen will, stellt unten auf „Frei üben“.','The next lines join tomorrow. To keep playing, switch to "Free practice" below.'):T('Alles gespielt, was heute zählt. Unten auf „Frei üben“ stellen, um weiterzuspielen.','Everything that counts today is played. Switch to "Free practice" below to keep playing.')); } }; }
{ const top=document.querySelector('#tab-train .panel .stats'), hud=$('jobavaHud')||$('theoryHud')||$('safeHud')||$('ownHud')||$('missHud');   // directly under the buttons, above the counters
  if((top||hud)&&!$('lnHud')) (top||hud).insertAdjacentHTML(top?'beforebegin':'afterend','<div class="hud hidden" id="lnHud" style="margin-bottom:10px"><div class="seqbar"><select id="lnRep">'+REPS.map(r=>'<option value="'+r.key+'">'+esc(r.n[L])+' ('+r.lines.length+T(' Linien',' lines')+')</option>').join('')+'</select></div><div class="seqbar"><select id="lnView"><option value="plan">'+T('Tagesplan (Linien kommen, bis sie sitzen)','Daily plan (lines return until they sit)')+'</option><option value="known">'+T('Nur bekannte Linien (keine neuen, ohne Ende)','Known lines only (no new ones, endless)')+'</option><option value="free">'+T('Frei üben (alle Linien der Reihe nach, ohne Wertung)','Free practice (all lines in order, not scored)')+'</option></select></div><div class="seqbar"><select id="lnSel"></select></div><div class="seqbar"><select id="lnExp"><option value="after">'+T('Erklärung nach deinem Zug','Reason after your move')+'</option><option value="before">'+T('Erklärung vor dem Zug (Lernhilfe, zählt nicht als sauber)','Reason before the move (learning aid, not counted as clean)')+'</option><option value="off">'+T('Ohne Erklärungen','No reasons')+'</option></select></div><div class="note" id="lnInfo" style="margin-top:8px"></div><details id="lnDet"><summary class="note" style="cursor:pointer">'+T('Alle Linien mit Stand (antippen = diese Linie spielen)','All lines with status (tap = play this line)')+'</summary><div class="lnList" id="lnList"></div></details></div>');
  const rp=$('lnRep'); if(rp){ rp.value=Z().rep; rp.onchange=()=>{ const z=Z(); z.rep=rp.value; z.free=0; saveProg(); renderHud(); load(pick()); }; }
  const v=$('lnView'); if(v){ v.value=Z().view; v.onchange=()=>{ Z().view=v.value; saveProg(); renderHud(); load(pick()); }; }
  const ex=$('lnExp'); if(ex){ ex.value=Z().exp; ex.onchange=()=>{ Z().exp=ex.value; if(ex.value==='before'&&cur&&cur.src==='line'&&!freeRun) helped=true; saveProg(); if(cur&&cur.src==='line'&&!solved&&!locked) announce(); }; }
  const sl=$('lnSel'); if(sl) sl.onchange=()=>{ const p=byId[sl.value]; sl.value=''; if(!p) return; one=p; load(pick()); };
  const l=$('lnList'); if(l) l.onclick=e=>{ const r=e.target.closest('.r'); const p=r&&byId[r.dataset.id]; if(!p) return; one=p; $('lnDet').open=false; load(pick()); }; }
{ const f=renderHud; renderHud=function(){ f(); const on=$('mode').value===M, h=$('lnHud'); if(!h) return; h.classList.toggle('hidden',!on); if(!on) return; const c=counts(); if($('lnRep')) $('lnRep').value=Z().rep;
    $('lnInfo').textContent=c.done+'/'+c.all+T(' Linien sitzen',' lines sit')+' · '+c.open+T(' im Umlauf',' in rotation')+' · '+T('können heute einen Tag gutmachen: ','can gain a day today: ')+c.can+(c.due?' · '+T('Wiederholungen fällig: ','reviews due: ')+c.due:'')+' · '+T('neu heute ','new today ')+c.newTd+'/'+LN.NEW_DAY+(c.fresh?' ('+c.fresh+T(' noch ungesehen',' still unseen')+')':'');
    $('lnList').innerHTML=lnListHtml(); const sl=$('lnSel'); if(sl) sl.innerHTML='<option value="">'+T('Linie selbst wählen …','Choose a line yourself …')+'</option>'+SETS().map(r=>'<optgroup label="'+esc(r.n[L])+'">'+ALL.filter(p=>p.rep===r).map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+lnMark(p)+'</option>').join('')+'</optgroup>').join(''); }; }
{ const f=modeNote; modeNote=function(){ f(); if($('mode').value===M) $('modeNote').textContent=T('Skandinavisch mit Schwarz, deine Linien zum Nachspielen: Die App zieht für den Gegner, du spielst deine Züge. Beim ersten Mal stehen die Züge unter dem Brett, danach spielst du aus dem Kopf. Eine Linie sitzt nach sauberen Durchgängen an '+LN.NEED+' verschiedenen Tagen und kommt dann nach 7, 21 und 60 Tagen zur Wiederholung. Ein Fehler oder Tipp setzt sie zurück. Pro Tag kommen höchstens '+LN.NEW_DAY+' neue Linien dazu, solange weniger als '+LN.WIP+' im Umlauf sind. Über „Linie selbst wählen“ spielst du jede Linie sofort, auch eine neue; sie zählt wie jede andere. „Nur bekannte Linien“ bringt keine neuen. Zu jedem deiner Züge steht unter „Schwarz am Zug“ eine kurze Erklärung. Es gibt zwei Sammlungen, 1 mit …Dd6 und 2 mit …Da5 nach 3.Sc3; sie werden nie gemischt: Im obersten Feld unter den Knöpfen wählst du, welche trainiert wird, und es kommen nur Linien aus dieser Sammlung.','The Scandinavian with Black, your lines to replay: the app moves for the opponent, you play your moves. The first time the moves are shown under the board, after that you play from memory. A line sits after clean runs on '+LN.NEED+' different days and then returns for review after 7, 21 and 60 days. A mistake or a hint resets it. At most '+LN.NEW_DAY+' new lines join per day while fewer than '+LN.WIP+' are in rotation. With "Choose a line yourself" you play any line at once, a new one too; it counts like any other. \"Known lines only\" brings no new ones. Each of your moves has a short reason shown under \"Black to move\". There are two sets, 1 with …Qd6 and 2 with …Qa5 after 3.Nc3; they are never mixed: the top field under the buttons chooses which one is trained, and only lines from that set come up.'); }; }
window.__lines={ALL, REPS, Z, lnPick, counts, LN};
if(settings.mode===M && $('mode').value!==M) $('mode').value=M;
if($('mode').value===M){ modeNote(); renderHud(); load(pick()); }
})();
