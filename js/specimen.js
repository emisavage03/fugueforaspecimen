// Slice Layers (text only) — p5.js 2.x
// Press, drag across a layer, release to slice.
// Scroll to advance to the next layer; the previous layer fades out.
//
// Each stage is one block of text that types itself out letter by letter.
// The layer is just a text box that can be cut into pieces along with its text.

// --- per-page settings -----------------------------------------------------
// The sketch looks for an element on the page whose id matches one of the keys
// below (the <body> id works, so does any other element, e.g. <div id="mind">).
// The first match decides the texts for that page.
//   texts: one string per stage (index 0 = stage 1), shown on the layer.
const PAGE_CONFIGS = {
  "mind": {
    texts: [
      "The Specimen of the Mind",
      "The year is 1888. Dr. Rufus B. Weaver, professor at Hahnemann Medical College in Philadelphia, Pennsylvania, is engrossed in providing human dissections for his classroom. This year, Weaver will cement his legacy as an anatomist by creating the Greatest Specimen of the Mind.",
      "Right into the palms of his hands, the state delivers a corpse so emaciated by tuberculosis that it is practically devoid of fat. Because of this, Weaver can more easily separate the tissues of the body.",
      "To prepare it to become the world’s first complete cerebrospinal, or nervous system, dissection, the cadaver is injected with zinc chloride, a preservative, and left in a vat.",
      "Over the next several months, Weaver toils to isolate each individual somatic nerve, those found outside of the brain and spinal cord, keeping it moist in a wrapping of alcohol-soaked gauze.",
      "Upon reaching the brain, Weaver chips away at the skull, prying away the cranial nerves, stuffing the brain with hair, and injecting the eyes to keep them inflated. The skull alone takes two weeks.",
      "The nervous system, now set apart, is mounted onto a black board with a million little pins, each nerve painted white with lead paint.",
      "The specimen exists to this day, living after death as a remarkable practical tool for students of Drexel University, formerly Hahnemann Medical College.",
      "Weaver lovingly refers to this specimen as “Harriet,” named for the hospital cleaning lady it originated from.",
      "And what of the specimen of the body?",
    ],
  },
  "body": {
    texts: [
      "The Specimen of the Body",
      "The year is 1951. Dr. George Gey, cancer researcher at John Hopkins University in Baltimore, Maryland, is engrossed in developing a cure for cancer. This year, Gey will cement his legacy as a cell biologist by creating the Greatest Specimen of the Body.",
      "Right into the palms of his hands, the hospital delivers slivers of a malignant cervical tumor that practically refuses to die. Because of this, these cells persist outside the body when all others have died.",
      "To prepare it for testing, the sample is scraped in a vial with a solution of chicken blood, cow fetus, umbilical cord and salt. Overnight, the vial spins in a metal drum.",
      "Over the next several days, Gey’s assistant finds that the tumor sample has not died, as was typical of previous samples. In fact, this one seems to be thriving.",
      "Upon discovering its seeming immortality, Gey rushes to collect more samples of the tumor. The patient it originated from has died, so Gey gathers more tissue during the autopsy.",
      "The sample continues to proliferate during tests, disproving any doubts of a fluke. Gey mails the sample to his colleagues to be used in their research.",
      "The specimen exists to this day, living after death as an immortal cell line used in biological research all over the world.",
      "Gey dutifully refers to this specimen as “HeLa,” taken from the given name and surname of the woman it originated from.",
      "And what of the specimen of the mind?",
    ],
  },
};
const DEFAULT_PAGE = "mind";     // used if no matching id is found

// --- typewriter --------------------------------------------------------------
const TYPE_SPEED = 25;            // characters per second
const TYPE_DELAY_MS = 300;        // pause after a layer appears before typing starts

// --- font fallback -----------------------------------------------------------
// Glyphs missing from a loaded font (e.g. numbers) are drawn with this instead.
// The browser falls back one glyph at a time, so only the missing characters change.
const FONT_FALLBACK = "sans-serif";

// --- layer size --------------------------------------------------------------
const LAYER_WIDTH_RATIO = 0.8;    // layer width relative to the canvas width
const BOX_VERTICAL_PADDING = 50;  // px of empty space above and below the fully typed text
const OUTLINE_ALPHA = 40;         // 0 hides the edge of the layer, higher shows it

// --- scroll progression ------------------------------------------------------
const SCROLL_THRESHOLD = 800;     // total wheel distance needed to change layer
const SCROLL_COOLDOWN_MS = 600;   // wheel input is ignored this long after a change (swallows trackpad momentum)
const SCROLL_DECAY = 1;           // per frame: 1 = progress stays until you scroll on, 0.98 = slowly drains back
const PROGRESS_BAR_WIDTH = 300;   // px

const TEXT_SIZE_RATIO = 0.06;     // text size relative to the layer's on-screen width
const TEXT_PADDING = 50;           // px between the layer edge and the text box

const MIN_SLICE_LENGTH = 12;      // ignore tiny drags (e.g. clicks)
const SEPARATION = 40;            // how far each half travels
const SEPARATION_FRAMES = 100;    // how long the ease takes
const FADE_IN_SPEED = 120;         // alpha per frame
const FADE_OUT_SPEED = 6;         // alpha per frame
const MAX_LAYERS = 150;           // oldest pieces are dropped past this

const { config, thisId } = pickPageConfig();
let stageCount = 1;               // number of texts on this page

let layers = [];
let currentGroup = 0;             // id of the most recently added layer
let stepCount = 0;                // how many layer changes so far (can't go below 0)
let stageIndex = 0;               // 0 .. stageCount - 1
let sliceStart = null;
let sliceEnd = null;

let slicer;
let basicFont;
let displayFont;
let basicFontStack;               // basicFont's family followed by FONT_FALLBACK
let displayFontStack;             // displayFont's family followed by FONT_FALLBACK
let accentColor;
let scrollAccum = 0;              // wheel distance gathered toward the next/previous layer (signed)
let lastStepTime = 0;             // millis() of the last layer change

let otherSpecimen, toIntermission, specimenPath;


function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function pointInPolygon(px, py, verts) {
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const xi = verts[i].x, yi = verts[i].y;
    const xj = verts[j].x, yj = verts[j].y;
    const crosses = (yi > py) !== (yj > py) &&
      px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (crosses) inside = !inside;
  }
  return inside;
}

// Breaks a string into lines that fit maxWidth, using the current text settings.
// The lines are fixed up front so that typing never makes words jump around.
function wrapLines(str, maxWidth) {
  const words = str.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (line && textWidth(test) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Sets the font, color and size used for a stage's text. Shared by sizing and drawing
// so the box is measured with exactly the style it will be drawn in.
function applyTextStyle(stage, boxW) {
  if (stage === 0) {
    textFont(displayFontStack);
    fill(accentColor);
    textLeading(140);
    textSize(max(28, boxW * TEXT_SIZE_RATIO * 2));
  } else {
    textFont(basicFontStack);
    fill(255);
    textSize(max(14, boxW * TEXT_SIZE_RATIO * 0.5));
  }
}

// How many characters of a layer's text are showing right now.
function visibleChars(typeStart) {
  const elapsed = millis() - typeStart - TYPE_DELAY_MS;
  return elapsed <= 0 ? 0 : floor((elapsed / 1000) * TYPE_SPEED);
}

// True once the newest layer has typed out all of its text. Scrolling and the
// progress bar both wait for this. (If the newest layer is gone, don't block.)
function currentLayerTyped() {
  const l = layers.find((layer) => layer.groupId === currentGroup);
  if (!l) return true;
  return visibleChars(l.typeStart) >= l.label.length;
}

// Passing a loaded font straight to textFont() uses only that font. A family
// string lets us append a fallback, so glyphs the font lacks still draw.
function fontStack(font) {
  const family = font && font.face && font.face.family;
  return family ? family + ", " + FONT_FALLBACK : font;
}

class Layer {
  // (ix, iy, iw, ih): the text box. Moves with the piece.
  // verts: convex polygon that clips the text (starts as the full rectangle)
  constructor(ix, iy, iw, ih, verts, alpha = 255, groupId = 0, label = "", stage = 0, lines = null) {
    this.groupId = groupId; // pieces of one original layer share an id
    this.label = label;     // text drawn on the layer (sliced along with it)
    this.ix = ix;
    this.iy = iy;
    this.iw = iw;
    this.ih = ih;
    this.verts = verts;
    this.alpha = alpha;
    this.fadingIn = alpha < 255;
    this.fadingOut = false;
    this.dead = false;
    // separation motion
    this.moveT = 1; // 1 = finished
    this.moveDir = { x: 0, y: 0 };
    this.stageIndex = stage;
    // typewriter: pieces of one layer share the start time and the wrapped lines
    this.typeStart = millis();
    this.lines = lines;     // wrapped when the layer is created (see addLayerAt)
  }

  // (w, h) is the size of the layer, centered on (cx, cy)
  static create(w, h, cx, cy, groupId, label, stage, lines) {
    const x = cx - w / 2;
    const y = cy - h / 2 - 20;
    const verts = [
      { x: x, y: y },
      { x: x + w, y: y },
      { x: x + w, y: y + h },
      { x: x, y: y + h },
    ];
    return new Layer(x, y, w, h, verts, 0, groupId, label, stage, lines);
  }

  fadeOut() {
    this.fadingOut = true;
    this.fadingIn = false;
  }

  contains(x, y) {
    return pointInPolygon(x, y, this.verts);
  }

  update() {
    if (this.fadingOut) {
      this.alpha = max(0, this.alpha - FADE_OUT_SPEED);
      if (this.alpha <= 0) this.dead = true;
    } else if (this.fadingIn) {
      this.alpha = min(255, this.alpha + FADE_IN_SPEED);
      if (this.alpha >= 255) this.fadingIn = false;
    }

    if (this.moveT < 1) {
      const prev = easeOutCubic(this.moveT);
      this.moveT = min(1, this.moveT + 1 / SEPARATION_FRAMES);
      const newStep = easeOutCubic(this.moveT) - prev;
      const dx = this.moveDir.x * newStep;
      const dy = this.moveDir.y * newStep;
      for (const v of this.verts) {
        v.x += dx;
        v.y += dy;
      }
      this.ix += dx;
      this.iy += dy;
    }
  }

  display() {
    // draw the text clipped to the polygon
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.moveTo(this.verts[0].x, this.verts[0].y);
    for (let i = 1; i < this.verts.length; i++) {
      drawingContext.lineTo(this.verts[i].x, this.verts[i].y);
    }
    drawingContext.closePath();
    drawingContext.clip();

    // globalAlpha fades everything drawn inside the clip; restore() below resets it
    drawingContext.globalAlpha = this.alpha / 255;

    // the text is clipped to the polygon, so it is cut and moves with the piece
    if (this.label) {
      push();
      noStroke();

      applyTextStyle(this.stageIndex, this.iw);

      // Lines are laid out for the full text, then only the typed part is drawn.
      // Stage 0 (display font) is centered; every other stage (basic font) is
      // aligned left. Either way, letters appear in place as they type.
      const alignLeft = this.stageIndex !== 0;
      textAlign(LEFT, TOP);
      const boxW = this.iw - TEXT_PADDING * 2;
      const boxH = this.ih - TEXT_PADDING * 2;
      if (!this.lines) this.lines = wrapLines(this.label, boxW);   // normally set at creation

      const lead = textLeading();
      let y = this.iy + TEXT_PADDING + (boxH - this.lines.length * lead) / 2;
      let remaining = visibleChars(this.typeStart);

      for (const line of this.lines) {
        if (remaining <= 0) break;
        const x = alignLeft
          ? this.ix + TEXT_PADDING
          : this.ix + TEXT_PADDING + (boxW - textWidth(line)) / 2;
        text(line.slice(0, remaining), x, y);
        remaining -= line.length + 1;   // +1 for the space the wrap dropped
        y += lead;
      }
      pop();
    }
    drawingContext.restore();

    // the shape (faint outline so the cuts stay visible)
    if (OUTLINE_ALPHA > 0) {
      push();
      noFill();
      stroke(255, OUTLINE_ALPHA * (this.alpha / 255));
      strokeWeight(1);
      beginShape();
      for (const v of this.verts) vertex(v.x, v.y);
      endShape(CLOSE);
      pop();
    }
  }

  // Points where segment a->b crosses the polygon's edges
  crossings(a, b) {
    const hits = [];
    const r = { x: b.x - a.x, y: b.y - a.y };
    for (let i = 0; i < this.verts.length; i++) {
      const p = this.verts[i];
      const q = this.verts[(i + 1) % this.verts.length];
      const s = { x: q.x - p.x, y: q.y - p.y };
      const denom = r.x * s.y - r.y * s.x;
      if (Math.abs(denom) < 1e-9) continue; // parallel
      const ap = { x: p.x - a.x, y: p.y - a.y };
      const t = (ap.x * s.y - ap.y * s.x) / denom; // along the slice
      const u = (ap.x * r.y - ap.y * r.x) / denom; // along the edge
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
        const pt = { x: a.x + r.x * t, y: a.y + r.y * t };
        if (!hits.some((h) => dist(h.x, h.y, pt.x, pt.y) < 0.5)) hits.push(pt);
      }
    }
    return hits;
  }

  // The slice counts only if it enters one edge and exits another.
  isCutBy(a, b) {
    return this.crossings(a, b).length === 2;
  }

  // Splits into two Layers along a->b. Returns [] if the cut fails.
  slice(a, b) {
    if (this.fadingOut || !this.isCutBy(a, b)) return [];

    const d = { x: b.x - a.x, y: b.y - a.y };
    const side = (v) => d.x * (v.y - a.y) - d.y * (v.x - a.x);

    const posSide = [];
    const negSide = [];
    const n = this.verts.length;

    for (let i = 0; i < n; i++) {
      const v1 = this.verts[i];
      const v2 = this.verts[(i + 1) % n];
      const s1 = side(v1);
      const s2 = side(v2);

      (s1 >= 0 ? posSide : negSide).push({ x: v1.x, y: v1.y });

      if (s1 * s2 < 0) {
        const t = s1 / (s1 - s2);
        const cut = { x: v1.x + (v2.x - v1.x) * t, y: v1.y + (v2.y - v1.y) * t };
        posSide.push({ x: cut.x, y: cut.y });
        negSide.push({ x: cut.x, y: cut.y });
      }
    }

    if (posSide.length < 3 || negSide.length < 3) return [];

    // unit normal pointing toward the positive side
    const len = Math.hypot(d.x, d.y);
    const nx = -d.y / len;
    const ny = d.x / len;

    const make = (verts, dirSign) => {
      const piece = new Layer(this.ix, this.iy, this.iw, this.ih, verts,
        this.alpha, this.groupId, this.label, this.stageIndex);
      piece.fadingIn = this.fadingIn;
      piece.typeStart = this.typeStart;   // keep typing in sync across pieces
      piece.lines = this.lines;
      piece.moveT = 0;
      piece.moveDir = { x: nx * SEPARATION * dirSign, y: ny * SEPARATION * dirSign };
      return piece;
    };

    return [make(posSide, 1), make(negSide, -1)];
  }
}

// --- page config -------------------------------------------------------------

// Finds which page we are on by looking for an element with one of the config ids.
function pickPageConfig() {
   for (const id of Object.keys(PAGE_CONFIGS)) {
    const config =  PAGE_CONFIGS[id];
    const thisId = id;
    if (document.getElementById(id))
       return { config, thisId }
  }
  console.warn("No element with an id from PAGE_CONFIGS found; using \"" + DEFAULT_PAGE + "\".");
  return PAGE_CONFIGS[DEFAULT_PAGE];
}

// --- layers ----------------------------------------------------------------

function addLayerAt(cx, cy) {
  const w = width * LAYER_WIDTH_RATIO;
  const label = (config.texts && config.texts[stageIndex]) || "";

  // Measure the finished text first, so the box can be sized to it: the text
  // height plus BOX_VERTICAL_PADDING above and below.
  push();
  applyTextStyle(stageIndex, w);
  textAlign(LEFT, TOP);
  const lines = wrapLines(label, w - TEXT_PADDING * 2);
  const textH = lines.length * textLeading();
  pop();
  const h = textH + BOX_VERTICAL_PADDING * 2 + TEXT_PADDING * 2;

  // keep the new layer fully on screen (centered if it is taller than the canvas)
  const x = w >= width ? width / 2 : constrain(cx, w / 2, width - w / 2);
  const y = h >= height ? height / 2 : constrain(cy, h / 2, height - h / 2);
  currentGroup += 1;
  layers.push(Layer.create(w, h, x, y, currentGroup, label, stageIndex, lines));
}

// Fades out every piece of the most recent layer.
function fadeOutCurrentGroup() {
  for (const l of layers) {
    if (l.groupId === currentGroup) l.fadeOut();
  }
}

// --- p5 --------------------------------------------------------------------

// p5 2.x: preload() is gone. loadImage() and loadFont() return promises,
// and p5 waits for an async setup() to finish before calling draw().
async function setup() {
  createCanvas(windowWidth, windowHeight);

  accentColor = color(229, 0, 126);

  stageCount = max(1, (config.texts || []).length);

  slicer = await loadImage("/assets/mindmatter/scalpel.png");
  slicer.resize(25, 25);
  slicer.filter(INVERT);

  basicFont = await loadFont("/assets/fonts/DeFonte reduced Normale.otf");
  displayFont = await loadFont("/assets/fonts/GutenbergTextura.ttf");
  basicFontStack = fontStack(basicFont);
  displayFontStack = fontStack(displayFont);
  textFont(basicFontStack);   // also used by the hint text and counters in draw()

  stageIndex = 0;
  addLayerAt(width / 2, height / 2);
  noCursor();

if (thisId === 'mind') {
  specimenPath = '/body.html';
} else {
  specimenPath = '/mind.html';
}
  otherSpecimen = createA(specimenPath, 'To the other Specimen...');
  otherSpecimen.position(width/2, height - 250);
  otherSpecimen.style("font-size", "30px");
  otherSpecimen.style("transform", "translateX(-50%)");
  otherSpecimen.style("cursor", "none");
  otherSpecimen.hide();
  toIntermission = createA('interlude.html', 'To Finale...');
  toIntermission.position(width/2, height - 200);
  toIntermission.style("font-size", "30px");
  toIntermission.style("transform", "translateX(-50%)");
  toIntermission.style("cursor", "none");
  toIntermission.hide();

}

function draw() {
  colorMode(RGB, 255);
  background("black");

  for (const l of layers) {
    push();
    blendMode(SCREEN);
    l.update();
    l.display();
    pop();
  }
  layers = layers.filter((l) => !l.dead);

  // slice guide line
  if (sliceStart && sliceEnd) {
    push();
    let strokePulse = 0.5 * sin(frameCount * 0.05) + 1;
    stroke(accentColor);
    setLineDash([5, 10 + strokePulse]);
    strokeWeight(2);
    line(sliceStart.x, sliceStart.y, sliceEnd.x, sliceEnd.y);
    pop();
  }

  // hint text + step counter
  noStroke();
  fill(255, 120);
  fill(accentColor);
  textFont(basicFontStack);
  textSize(20);
  textAlign(CENTER);
  text("Click and drag across layers to slice.", width/2, height - 135);
  scrollAccum *= SCROLL_DECAY;
    drawProgressBar();
  
  image(slicer, mouseX, mouseY - 28);

}

// Bar under the layer: fills as you scroll toward the next (or previous) layer.
// Hidden until the current layer has finished typing.
function drawProgressBar() {
  if (!currentLayerTyped()) return;
     if (stageIndex === 9) {
    toIntermission.show();
    otherSpecimen.show();
  } else
  {const fraction = constrain(Math.abs(scrollAccum) / SCROLL_THRESHOLD, 0, 1);
  const x = width / 2 - PROGRESS_BAR_WIDTH / 2;
  const y = height - 120;
  push();
   strokeWeight(5);
  strokeCap(SQUARE);
  stroke(255, 60);                                   // empty track
  line(x, y, x + PROGRESS_BAR_WIDTH, y);
  if (fraction > 0) {
    stroke(accentColor);                             // filled part
    line(x, y, x + PROGRESS_BAR_WIDTH * fraction, y);
    
  }
    noStroke();
  fill(accentColor);
  textFont(basicFontStack);
  textSize(20);
  textAlign(CENTER);
  text("Scroll to continue.", width/2, y + 30);
  pop();}
  
}

function setLineDash(list) {
  drawingContext.setLineDash(list);
}

function mousePressed() {
  sliceStart = { x: mouseX, y: mouseY };
  sliceEnd = { x: mouseX, y: mouseY };
}

function mouseDragged() {
  if (sliceStart) sliceEnd = { x: mouseX, y: mouseY };
}

function mouseReleased() {
  if (!sliceStart) return;
  const a = sliceStart;
  const b = { x: mouseX, y: mouseY };
  sliceStart = null;
  sliceEnd = null;

  if (dist(a.x, a.y, b.x, b.y) < MIN_SLICE_LENGTH) return;

  const next = [];
  for (const l of layers) {
    const pieces = l.slice(a, b);
    if (pieces.length) next.push(...pieces);
    else next.push(l);
  }
  layers = next;

  if (layers.length > MAX_LAYERS) layers.splice(0, layers.length - MAX_LAYERS);
}

// Moves to the next (newStep = 1) or previous (newStep = -1) layer.
function goToStage(newStep) {
  if (newStep < 0 && stepCount === 0) return;               // nothing before the first layer
  stepCount += newStep;
  stageIndex = ((stepCount % stageCount) + stageCount) % stageCount;

  // the previous layer (and any slices of it) fades out, then the new text appears
  fadeOutCurrentGroup();
  addLayerAt(width / 2, height / 2);
}

// Wheel distance is added up in scrollAccum (a global, so draw() leaves it alone).
// When it reaches SCROLL_THRESHOLD the layer changes and the bar resets.
function mouseWheel(event) {
  // no progress while the text is still typing; drop any stored wheel distance
  if (!currentLayerTyped()) {
    scrollAccum = 0;
    return false;
  }
  if (millis() - lastStepTime < SCROLL_COOLDOWN_MS) return false;

  scrollAccum += event.delta;                              // down = positive, up = negative
  if (stepCount === 0) scrollAccum = max(0, scrollAccum);  // can't go back from the first layer

  if (Math.abs(scrollAccum) >= SCROLL_THRESHOLD) {
    const newStep = scrollAccum > 0 ? 1 : -1;
    scrollAccum = 0;
    lastStepTime = millis();
    goToStage(newStep);
  }
  return false;                                            // keep the page itself from scrolling
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}