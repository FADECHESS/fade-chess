Fade Chess
==========
Master it. Move on.
Train your chess. Understand your learning.

Fade Chess is a chess tactics trainer that runs entirely in the browser.
Puzzles disappear ("fade") once you have really mastered them, and the
trainer uses how you solve - mistakes, hints and time - to decide what you
see next.

Live site:  https://fadechess.github.io/fade-chess/
Languages:  English (index.html) and German (de.html), switchable on the page
Accounts:   none. Progress is stored in the browser of the device you play on.


What is in the trainer
----------------------
Training modes
  Adaptive          The core mode. Puzzles are drawn a little below your level
                    and fade after repeated clean, fast solves on different
                    days. Mistakes and slow solves bring a puzzle back sooner.
  Beginner course   From the first move to solving puzzles on your own
                    (see below).
  My games          Puzzles made from the mistakes in your own games
                    (see below).
  Safe?             The blunder check as a drill, on moves from your own
                    games (see below).
  Theory quiz       Rules of chess theory as multiple-choice questions on a
                    position, ordered by topic and numbered rule (opening,
                    king safety, minor pieces, pawn structure, rooks,
                    trades, endgames). A question fades after correct
                    answers on three different days (theory.js).
  Jobava course     The Jobava London (1.d4, 2.Nc3, 3.Bf4) step by step from
                    White's side, in plain language: six chapters by Black's
                    setup, each step a position with four moves to choose
                    from. Steps fade like quiz questions (theory.js).
  Scandinavian      Your repertoire to replay move by move: the trainer plays
                    the opponent, you play your own moves. The first run
                    shows the moves, after that you play from memory. A line
                    sits after clean runs on three different days and then
                    returns for review after 7, 21 and 60 days. You can pick
                    any line yourself, train only the lines you already
                    know, or practise freely. Every move of yours has a
                    short reason, shown after the move or before it as a
                    learning aid. Included: two sets of the Scandinavian
                    for Black, 30 lines with ...Qd6 and 25 lines with
                    ...Qa5 after 3.Nc3; a field under the buttons chooses
                    which set is trained; the sets are never mixed
                    (lines.js).
  Blunder Pile      Only puzzles you got wrong, until you solve them cleanly.
  Arcade            Points, combo and high score, endless.
  Spaced Repetition, Cycles, Random
  Mind-Blowing, Brain Breakers   Puzzles you marked as favourites / as hardest.

Master Time        Every 25th puzzle in Adaptive is a position from a game
                   between titled players, slightly above your level.

Stats              Accuracy and speed per motif, a training diary, and an
                   export you can hand to an AI to discuss your training.


How Adaptive picks the next puzzle
----------------------------------
After calibration the player works on a stack of 150 puzzles at their level.
A puzzle fades after clean solves at target speed on 3 different days.

Order inside the stack:
  1. Mistakes that are due again always come first.
  2. Then a rhythm of three kinds of puzzle:
       - "can fade today"          one clean day missing
       - "groundwork for tomorrow" solved cleanly today, it can fade tomorrow
       - new puzzles
     The pattern is fade, fade, groundwork, ... and every few puzzles a new
     one: every 4th with up to 40 puzzles in rotation, every 6th up to 60,
     every 8th above that. An empty kind passes its place to the next.
  3. Once nothing more can fade or be prepared today, only new puzzles come.
     Other repeats (e.g. correct but slow) come when no new puzzle is left.

Refill: new puzzles are added bit by bit at any time. As long as fewer than
150 puzzles are open, about 10 unseen puzzles are kept ready, and more are
added as they are used - so there is always something new, also when every
puzzle of the stack has been seen. On a day with a lot of time the stack
fills faster. When 100 puzzles of a stack have faded, there is a final exam,
and the open puzzles move into the next stack.


Beginner course
---------------
For people who know the rules but have never solved puzzles. The help is
taken away step by step:

  1. Introduction   8 short steps: how to move, piece values, defended or
                    not, check and mate, "your opponent moves first",
                    two-move puzzles, the three questions (check? capture?
                    threat?), hint and solution. Can be skipped.
  2. 12 lessons     One motif each, 20 puzzles each: free pieces, mate in 1,
                    back-rank mate, fork, pin, skewer, discovered attack,
                    removing the defender, promotion, mate in 2, trapped
                    piece, deflection.
                    Inside every lesson:
                      - the first puzzle is shown move by move, then solved
                        by the learner
                      - puzzles 1-4   guided: the piece that moves is marked
                      - puzzles 5-10  a leading question only
                      - puzzles 11-20 on your own
  3. Mixed rounds   Three rounds of new puzzles with no motif named, as in
                    real puzzles.
  4. Final round    20 puzzles across all motifs. The share solved at the
                    first attempt sets the starting level in Adaptive.

In the course the hint comes in steps (kind of move, then the piece, then the
target square), and after each puzzle one line says what was won. Puzzles
solved with a mistake or a hint come back a little later.


My games
--------
In the Puzzles tab, enter a Chess.com or Lichess username and tap "Find my
mistakes" (pasting PGN works too). The trainer fetches the player's recent
public games, checks every move with a chess engine and turns clear mistakes
into puzzles: missed chances, missed only-moves and the player's own blunders.

Where the continuation is clear, a solution runs over several moves. After
solving, a note below the board says what happened in the game, which line was
better and what it wins. After three clean solves on different days a position
moves to the pile "Solved mistakes", where it can be repeated at any time; a
mistake there puts it back with the open ones.

After the first analysis the page keeps the pile up to date by itself: each
time it is opened (and every few hours while it stays open) it fetches the
games played since the last analysed one, at most 10 per run, and analyses
them in the background. Before each of these puzzles a popup names the core
principle the move in the game broke (for example "Blunder check: is the
square safe?" or "Your opponent's threat comes first"); the Stats tab counts
how often each principle shows up. Both can be switched off in the Puzzles tab.

The analysis runs on the player's device and takes about half a minute per
game. Nothing is uploaded; the only outside requests are the game downloads
from Chess.com or Lichess.


Safe? (blunder check)
---------------------
A mode of its own in the mode list. The player sees a position from one of
their games with one planned move (arrow) and answers only "Safe" or
"Blunder". About half of the moves are the player's real blunders from
"My games"; the other half are fine: the engine's best move in a mistake
position, or a move the player made that spoiled nothing. Unlike a puzzle,
nothing in the task says that a tactic exists - as in a game.

After the answer the move is played and, for a blunder, the punishment is
shown with the same explanation as in "My games". Counted are blunders
spotted and false alarms (safe moves taken for blunders); both appear below
the board, in the Stats tab and in the AI export. Positions answered wrongly
come back first on a later day. The mode needs at least 3 blunders and 3 safe
moves, so it works as soon as a few games have been analysed. From every
newly analysed game up to two more safe moves are stored, preferably ones
that look risky (captures, moves onto an attacked square). The mode changes
neither the puzzle rating nor the stacks.


Files
-----
This folder IS the website. index.html must stay at the top level, next to
the other files and folders.

  index.html, de.html     the trainer (English and German)
  course.js               the beginner course
  games.js                "My games"
  theory.js               the theory quiz and the Jobava course
  lines.js                the opening lines
  engine/                 Stockfish.js, the chess engine used by "My games".
                          A separate program under the GNU GPL v3; see
                          engine/README.txt
  data/band-*.json        10,500 puzzles in 21 rating bands (600 to 2600+),
                          loaded as a player needs them
  data/master-*.json      the Master Time puzzles, by rating band
  data/canon.json         the 12 lessons of the beginner course
  data/course.json        introduction, mixed rounds and final round of the
                          beginner course
  pieces/                 the piece styles
  cover.jpg               the banner picture
  credits.html            sources and licences (keep it linked: some piece
                          sets require attribution)
  privacy.html, imprint.html
  COPYRIGHT.txt           copyright notice for Fade Chess
  LICENSE-*.txt, COPYRIGHT-*.txt   licence texts of the piece sets (keep them
                          in the folder)
  .nojekyll               tells GitHub Pages to serve the folder as it is


Updating the site
-----------------
The site is served by GitHub Pages from the main branch of this repository.
Replace the files here with the new version of the folder and commit to main;
the live site follows within a minute or two. Visitors may need to reload the
page once to get the new version.

After an update, open the site once on a phone and once on a computer and
solve a puzzle.


Copyright and licences
----------------------
Copyright (c) 2026 Bernd Marquardt. All rights reserved.
Fade Chess is not open source; see COPYRIGHT.txt.
Contact: brndmrqdt@icloud.com

Third-party material keeps its own licence: the puzzles come from the Lichess
puzzle database (CC0), the piece sets and the chess engine are listed in
credits.html and COPYRIGHT.txt.
