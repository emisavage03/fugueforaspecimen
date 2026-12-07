// Slice Layers (images) — p5.js
// Press, drag across a layer, release to slice.
// Double click to add a new image layer at the cursor; the previous layer fades out.

// Add your own image paths here (e.g. "assets/photo1.jpg").
// If the list is empty, the sketch generates placeholder images instead.
const IMAGE_FILES = [
  "assets/mindmatter/fugueFigure01.gif",
  "assets/mindmatter/fugueFigure02.gif",
  "assets/mindmatter/fugueFigure03.gif",
  "assets/mindmatter/fugueFigure04.gif",
  "assets/mindmatter/fugueFigure05.gif",
  "assets/mindmatter/fugueFigure06.gif",
  "assets/mindmatter/fugueFigure07.gif",
  "assets/mindmatter/fugueFigure08.gif",
  "assets/mindmatter/fugueFigure09.gif",
  "assets/mindmatter/fugueFigure10.gif",
];

const MIN_SLICE_LENGTH = 12;   // ignore tiny drags (e.g. clicks)
const SEPARATION = 40;         // how far each half travels
const SEPARATION_FRAMES = 100;  // how long the ease takes
const FADE_IN_SPEED = 12;      // alpha per frame
const FADE_OUT_SPEED = 6;      // alpha per frame
const MAX_LAYERS = 150;        // oldest pieces are dropped past this
let MAX_IMAGE_WIDTH;   // loaded images are myScaled down to this width

let layers = [];
let loadedImages = [];
let currentGroup = 0; // id of the most recently added layer
let sliceStart = null;
let sliceEnd = null;

let slicer; 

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

class Layer {
  // img: p5.Image or p5.Graphics
  // (ix, iy, iw, ih): where the image is drawn. Moves with the piece.
  // verts: convex polygon that clips the image (starts as the full rectangle)
  constructor(img, ix, iy, iw, ih, verts, alpha = 255, groupId = 0) {
    this.groupId = groupId; // pieces of one original layer share an id
    this.img = img;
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
  }

  // (w, h) is the size the image is displayed at
  static fromImage(img, w, h, cx, cy, groupId) {
    const x = cx - w / 2;
    const y = cy - h / 2;
    const verts = [
      { x: x, y: y },
      { x: x + w, y: y },
      { x: x + w, y: y + h },
      { x: x, y: y + h },
    ];
    return new Layer(img, x, y, w, h, verts, 0, groupId);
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
      const mymyStep = easeOutCubic(this.moveT) - prev;
      const dx = this.moveDir.x * mymyStep;
      const dy = this.moveDir.y * mymyStep;
      for (const v of this.verts) {
        v.x += dx;
        v.y += dy;
      }
      this.ix += dx;
      this.iy += dy;
    }
  }

  display() {
    // draw the image clipped to the polygon
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.moveTo(this.verts[0].x, this.verts[0].y);
    for (let i = 1; i < this.verts.length; i++) {
      drawingContext.lineTo(this.verts[i].x, this.verts[i].y);
    }
    drawingContext.closePath();
    drawingContext.clip();

    // globalAlpha (instead of tint) keeps animated GIFs fast and smooth;
    // restore() below resets it
    drawingContext.globalAlpha = this.alpha / 255;
    image(this.img, this.ix, this.iy, this.iw, this.ih);
    drawingContext.restore();

    // the shape
    noFill();
    beginShape();
    for (const v of this.verts) vertex(v.x, v.y);
    endShape(CLOSE);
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
      const piece = new Layer(this.img, this.ix, this.iy, this.iw, this.ih, verts, this.alpha, this.groupId);
      piece.fadingIn = this.fadingIn;
      piece.moveT = 0;
      piece.moveDir = { x: nx * SEPARATION * dirSign, y: ny * SEPARATION * dirSign };
      return piece;
    };

    return [make(posSide, 1), make(negSide, -1)];
  }
}

// --- image sources ---------------------------------------------------------

function generateImage() {
  const w = floor(random(300, MAX_IMAGE_WIDTH));
  const h = floor(random(200, 300));
  const g = createGraphics(w, h);
  g.pixelDensity(1);
  g.colorMode(HSB, 360, 100, 100, 255);

  const h1 = random(360);
  const h2 = (h1 + random(40, 140)) % 360;
  for (let y = 0; y < h; y++) {
    const t = y / h;
    g.stroke((lerp(h1, h2, t) + 360) % 360, 60, lerp(95, 55, t));
    g.line(0, y, w, y);
  }

  g.noStroke();
  for (let i = 0; i < 14; i++) {
    g.fill((h1 + random(-40, 80) + 360) % 360, random(30, 80), random(60, 100), random(40, 110));
    g.circle(random(w), random(h), random(30, 160));
  }

  g.noFill();
  g.stroke(0, 0, 100, 160);
  g.strokeWeight(3);
  g.rect(6, 6, w - 12, h - 12);
  return g;
}

// Returns { img, w, h }. Loaded images are used directly (not copied into a graphics buffer), so animated GIFs keep playing. Scaling happens at draw time.
function nextImage() {
  if (loadedImages.length === 0) {
    const g = generateImage();
    return { img: g, w: g.width, h: g.height };
  }
  const src = random(loadedImages);
  const myScale = min(1, MAX_IMAGE_WIDTH / src.width);
  return { img: src, w: floor(src.width * myScale), h: floor(src.height * myScale) };
}

// --- layers ----------------------------------------------------------------

function addLayerAt(cx, cy) {
  const { img, w, h } = nextImage();
  // keep the new layer fully on screen
  const x = constrain(cx, w / 2, width - w / 2);
  const y = constrain(cy, h / 2, height - h / 2);
  currentGroup += 1;
  layers.push(Layer.fromImage(img, w, h, x, y, currentGroup));
}

// Fades out every piece belonging to the most recently added layer.
function fadeOutCurrentGroup() {
  for (const l of layers) {
    if (l.groupId === currentGroup) l.fadeOut();
  }
}

// --- p5 --------------------------------------------------------------------

// p5 2.0: preload() is gone. loadImage() returns a promise,
// and p5 waits for an async setup() to finish before calling draw().
async function setup() {
  createCanvas(windowWidth, windowHeight);
  MAX_IMAGE_WIDTH = width * 0.8;
  
  slicer = await loadImage("assets/mindmatter/scalpel.png");
  slicer.resize(25, 25);
  slicer.filter(INVERT);

  for (const path of IMAGE_FILES) {
    loadedImages.push(await loadImage(path));
  }

  addLayerAt(width / 2, height / 2);
  noCursor();
}

function draw() {
  colorMode(RGB, 255);
  background("black");

  for (const l of layers) {
    l.update();
    l.display();
  }
  layers = layers.filter((l) => !l.dead);

  // slice guide line
  if (sliceStart && sliceEnd) {
    push();
    let strokePulse = 0.5 * sin(frameCount * 0.05) + 1;
    stroke("deeppink");
    setLineDash([5, 10 + strokePulse]); 
    strokeWeight(2);
    line(sliceStart.x, sliceStart.y, sliceEnd.x, sliceEnd.y);
    pop();
  }

  // hint text
  noStroke();
  fill(255, 120);
  textSize(13);
  textAlign(LEFT, TOP);
  text("drag across a layer to slice  •  double click to add a layer (the previous one fades out)", 16, 16);

  image(slicer, mouseX, mouseY - 28);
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

function doubleClicked() {
  // the previous layer (and any slices of it) fades out, then the new one appears
  fadeOutCurrentGroup();
  addLayerAt(width/2, height/2);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  MAX_IMAGE_WIDTH = width * 0.8;
}