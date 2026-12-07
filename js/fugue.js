// Instance mode (required alongside Strudel). Written for p5 2.x.
// Reads window.strudelEvents: one { midi, fireAt } entry per note.

new p5((p) => {
  const NOTE_LIFE_MS = 9000;
  const NOTE_COLORS = [229, 0, 65];

  let music, psych, noteFont;
  let notes = [];
  let gradient;

  p.setup = async () => {
    p.createCanvas(p.windowWidth, p.windowHeight);
    p.imageMode(p.CENTER);
    p.colorMode(p.RGB, 255, 255, 255, 100);

     music = p.createVideo("/assets/fugue/fugueDefinitionMusic.mp4");
   music.hide();
  music.autoplay();
  music.loop();

  
  psych = p.createVideo("/assets/fugue/fugueDefinitionPsych.mp4");
   psych.hide();
  psych.autoplay();
  psych.loop();
  };

  p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);

  p.draw = () => {
    drawBackground();

    p.blendMode(p.SCREEN);
    drawNotes();
  };


  function drawBackground() {
    p.blendMode(p.BLEND);
    p.background(0);
  

    const mix = p.constrain(p.mouseX / p.width, 0.05, 0.95);

    p.push();
    p.tint(255, mix * 200);
    p.image(music, p.width / 2, p.height / 2, 1.777777778*p.height/2, p.height/2);
    p.pop();

    p.blendMode(p.EXCLUSION);
    p.push();
    p.tint(255, (1 - mix) * 200);
    p.image(psych, p.width / 2, p.height / 2, 1.777777778*p.height/2, p.height/2);
    p.pop();
  }



  function drawGlow(x, y, [r, g, b], radius) {
  const ctx = p.drawingContext;
  // (inner x, inner y, inner radius, outer x, outer y, outer radius)
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 1)`); // solid center
  gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`); // transparent edge
  ctx.fillStyle = gradient;
  p.circle(x, y, radius * 2); // p5 takes a diameter
}

  // ---- scrolling notes ----
  function drawNotes() {
    const now = performance.now();
    const queue = window.strudelEvents || [];
    

    // move notes whose time has arrived from the queue to the screen
    for (let i = queue.length - 1; i >= 0; i--) {
      if (now >= queue[i].fireAt) {
        const [{ midi, voice }] = queue.splice(i, 1);
        notes.push({ midi, voice, born: now });
      }
    }

    notes = notes.filter((n) => now - n.born < NOTE_LIFE_MS);

   

    p.push();
    p.noStroke();
    if (noteFont) p.textFont(noteFont);
    p.textSize(30);
    p.textAlign(p.CENTER);

    for (const n of notes) {
      const age = (now - n.born) / NOTE_LIFE_MS; // 0 to 1
      const x = p.width * (0.95 - 0.9 * age);
      const y = p.map(n.midi, 84, 38,
        0,
        p.height/8);

       let space; 
      if (n.voice == "treble") {
       space = 30; 
      } else if (n.voice == "bass") {
        space = 7*p.height/8 - 10;
      }

     drawGlow(x, y + space, NOTE_COLORS, p.min(50, 50 * age * (1 - age)));
    }
    p.pop();
  }

  
});