// talk-it w claude 3
// by essavage
// with Bach's Art of the Fugue Contrapunctus III
// transcribed from https://imslp.org/wiki/Special:ReverseLookup/724692
//
// Audio + hap feed. All visuals live in p5 (see piece-sketch.js).
//
// Classic script (no import/export), so it works in plain HTML.
// Load order:
//   <script src="https://unpkg.com/@strudel/web@1.0.3"></script>
//   <script src="https://cdn.jsdelivr.net/npm/p5@1/lib/p5.min.js"></script>
//   <script src="strudel-piece.js"></script>
//   <script src="piece-sketch.js"></script>
// Audio needs a user gesture, so call startPiece from a click.
//
// p5 MUST run in instance mode (new p5(p => {...})). Strudel's initStrudel()
// defines globals like ceil/floor/round, which collide with p5's global mode.

// Wrapped in an IIFE so re-loading this script cannot redeclare its constants.
(() => {
let ready = null;

const events = [];

// Strudel 1.0.3 calls this as (targetTime, hap, currentTime, cps).
// Times are in seconds on the audio clock.
const sendMidi = (voice) => (targetTime, hap, currentTime) => {
  const n = hap.value.note;
  const midi = typeof n === "number" ? n : noteToMidi(n);
  const delay = Math.max(0, targetTime - currentTime) * 1000;
  events.push({ midi, voice, fireAt: performance.now() + delay });
};

// Piano samples
const PIANO_URL =
  "https://samples.grbt.com.au/strudel.json";

// ---------------------------------------------------------------------------
// Score data
// ---------------------------------------------------------------------------

// The REPL's transpiler turns every "double-quoted string" into a pattern.
// Plain JS has no transpiler, so strings are wrapped with mini() by hand.
const arr = (...sections) =>
  arrange(...sections.map(([cycles, str]) => [cycles, mini(str)]));

function fuguePhrases() {
  const trebleClef = arr(
    [1, "[~ d4] [d5] [~@2 c#5 b4] [a4 g4 f4 e4]"],
  [1, "[d4 c#4 d4 e4] [f4 d4 e4 f4] [g4 f#4 g4 a4] [bb4 g4 a4 bb4]"],
  [1, "[bb4 a4] [~ a4 g4 a4] [bb4 d5 c5 bb4] [c5 bb4 a4 g4]"],
  [1, "[f4 bb4 a4 g4] [a4 g4 f4 e4] [d4 g4 f4 e4, ~ a4] [f4 e4 d4 c4, a5]"],
  [1, "[b3 e4, ~@2 g#5 f#5] [g#4 e4, e5 d5 c5 b4] [c4 d4 c4 b3, a4 g#4 a4 b4] [a3 g4, c5 a4 b4 c5]"],
  [1, "[d5 c#5 d5 e5, f4 g4 f4 e4] [d4 d5, f5 d5 e5 f5] [g#4@2 a4 b4, f5 e5] [c5 b4, ~ e5 d5 e5]"],
  [1, "[a4, f5 a5 g5 f5] [g5 f5 e5 d5, ~ g#4] [c5 f5 e5 d5, a4] [e5 d5 c5 bb4, ~ e4]"],
  [1, "[f4, a4 d5 c5 bb4] [c5 bb4 a4 g#4, ~ f4] [a4 e5, e4] [c#5, ~ g4]"],
  [1, "[d5, ~@2 f4 g4] [a4, ~ c5] [d4, ~@2 bb4 d5] [g5 e5, ~ g4]"],
  [1, "[c#5, e4@2 f4 g4] [f4 e4, ~ c5] [d4 ~, d5 f5] [e5 g5 bb4@2, ~ e4]"],
  [1, "[f4 ~, a4 d5] [c#5 e5 g4@2, ~ c#4] [f4, d4] [a4, ~ c5]"],
  [1, "[b4, ~@2 g#4 f#4] [~ f4 e4 d4, ~ g#4] [c4 b3 c4 d4, a4] [e4 c4 d4 e4]"],
  [1, "[f4 ~] [~] [b4 c5 d5 b4] [c5]"],
  [1, "[f4 a4 g4 f4] [bb4, g4 f4 e4 d4] [f4, c4 f4 e4 d4] [g4, e4 d4 c#4 b3]"],
  [1, "[f4 a4 g4 f4] [g4 f4 e4 d4] [g4 bb4 a4 g4] [a4 g4 f4 e4]"],
  [1, "[a4 c5] [f5, ~ a4] [bb4 d5 d5 bb4] [e5, c5 bb4 a4 g4]"],
  [1, "[f4 a4 g4 f4] [d5, g4 f4 e4 d4] [e4 bb4 a4 g4] [c#5, a4 g4 f4 e4]"],
  [1, "[d5, d4 c5 bb4 a4] [g4 f4 e4 g4] [a5, f4 e4] [~ c#5]"],
  [1, "[f5, d5 a4] [d5 c5] [d5, ~@2 bb4 a4] [g4 f4]"],
  [1, "[c#5, e4@2 f4 g4] [f4 e4] [d4 g4, d5] [e5, ~ bb4]"],
  [1, "[f5, a4 c5] [f4@2 a4 g4] [a4 e5 d5 c#5, ~ g5] [d5 c5 bb4 a4, f4 e4]"],
  [1, "[d5, bb4 c5] [bb4 a4] [g4, ~ d5 c5 bb4] [c5 bb4 a4 g4]"],
  [1, "[a4 c6 bb5 a5, ~ c4] [bb5 a5 g5 f5] [e5 f5 g5@2, ~@2 bb4 a4] [~ g5, g4 f4 e4 d4]"],
  [1, "[g5 f5, c4 bb3 c4 d4] [e4 c4 d4 e4, ~ c5 bb4 c5] [f4 e4 f4 g4, a4 d5] [a4 f4 g4 a4, c5 b4]" ],
  [1, "[a4 g4, c5@2 bb4 a4] [bb4, ~ g4 f4 g4] [a4 c5 bb4 a4, ~ f5] [bb4 a4 g4 f4, d5]"],
  [1, "[e4 a4 g4 f4, ~ c5 bb4 a4] [g4 f4 e4 d4, bb4 a4 g4 f4] [c4, e4 f4 g4 a4] [bb4, ~ c4 d4 e4]"],
  [1, "[f4, ~ a4 b4 c5] [d5, ~ e4 f#4 g#4] [a4, ~ c5 d5 e5] [f5, ~ g4 a4 b4]"],
  [1, "[c5 e4, ~ f5 e5 d5] [f#4 g#4, e5 d5 c5 b4] [a4 c4, c5 d5 c5 bb4] [d4 e4, c5 bb4 a4 g4]"],

)

  const bassClef = arr(
    [7, "[~]"],
  [1, "[~ d3] [d4@3 ~] [~@2 c#4 b3] [a3 g3 f3 e3]"],
  [1, "[d3 c#3 d3 e3] [f3 d3 e3 f3] [g3 f#3 g3 a3] [bb3 g3 a3 g3]"],
  [1, "[bb3 a3] [~ a3 g3 a3] [bb3 d4 c4 bb3] [c4 bb3 a3 g3]"],
  [1, "[f3 bb3 a3 g3] [a3 g3 f3 e3] [d3 g3 f3 e3, ~ a3] [f3 e3 d3 c3, ~ e4]"],
  [1, "[f4 d4, d3 b2] [e4 d4 c4 b3, e3] [a2, a3 g#3 a3 b3] [c4 a3 b3 c4]"],
  [1, "[d4 c#4 d4 e4, ~ g3 f3 e3] [f4 d4 e4 f4, d3 c3 b2 a2] [f4 e4, g#2@6 f#2 g#2] [a2 g2 f2 e2, ~ e4 d4 e4]"],
  [1, "[d2 d3] [e3 c3] [f3 b2] [c#3 a2]"],
  [1, "[d3, a3@2 bb3 a3] [bb3, ~ d3] [e3, ~@2 c4 bb3] [c4, ~ c3]"],
  [1, "[f3 a3 g3 f3] [g3 f3 e3 d3] [g3 bb3 a3 g3] [a3 g3 f3 e3]"],
  [1, "[a3] [~ bb3] [g3 e3] [a3 a2]"],
  [1, "[bb2, f3, ~ d3] [d4 bb3] [a3@2 c#4 b3] [a3 g3 f3 e3]"],
  [1, "[d3 c#3 d3 e3] [f3 d3 e3 f3] [g3 f#3 g3 a3] [bb3 g3 a3 bb3]"],
  [1, "[bb3 a3] [~ a3 g3 a3] [bb3 d4 c4 bb3] [c4 bb3 a3 g3]"],
  [1, "[f3 bb3 a3 g3] [a3 g3 f3 e3] [d3] [~ d3 e3 f3]"],
  [1, "[g3 a3 g3 f3] [g3 f3 e3 d3] [e3 f3 e3 d3] [e3 c3 d3 e3]"],
  [1, "[f3] [c4]"],
  [1, "[a3] [f3]"],
  [1, "[e3]@2 [f3] [g3]"],
  [1, "[a3]@2 [~ bb3] [a3 g3]"],
  [1, "[f3 d4] [c4 b3] [a3 f4] [e4 d4]"],
  [1, "[c4] [b3] [a3] [g3]"]
  );

  return { trebleClef, bassClef };
}

function buildPattern() {
  const { trebleClef, bassClef } = fuguePhrases();

  // false = keep playing the sound AND send the note to the sketch
  const treble = (p, name) =>
    note(p).sound("pianosg4").pan(sine.slow(4)).onTrigger(sendMidi(name), false);
   
  const bass = (p, name) =>
    note(p).sound("pianosg4").pan(cosine.slow(4)).onTrigger(sendMidi(name), false);

  return stack(treble(trebleClef, "treble"), bass(bassClef, "bass")).cpm(70 / 2).adsr("0:1:0.7:2").clip("2");

}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

function init() {
  if (!ready) {
    // In 1.0.3 initStrudel() returns nothing, so awaiting it does not wait.
    // The prebake hook runs once arrange, mini, note, etc. are defined.
    ready = new Promise((resolve) => {
      initStrudel({
        prebake: async () => {
          await samples(PIANO_URL); // load the list of piano samples
          resolve();
        },
      });
    });
  }
  return ready;
}

async function startPiece() {
  await init();
  events.length = 0;
  buildPattern().play();
}

function stopPiece() {
  hush();
  events.length = 0;   // drop notes that were scheduled ahead of the stop
}

window.startPiece = startPiece;
window.stopPiece = stopPiece;
window.strudelEvents = events;   // read by piece-sketch.js

})();