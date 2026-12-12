// Instance mode (required alongside Strudel). Written for p5 2.x.
// Reads window.strudelEvents: one { midi, fireAt } entry per note.

new p5((p) => {
  const NOTE_LIFE_MS = 9000;
  const NOTE_COLORS = [229, 0, 65];

  let music, psych;
  let musicVid; psychVid;
  let myOpacity;
  let notes = [];
  let canvas;


  p.setup = async () => {
    canvas = p.createCanvas(p.windowWidth, p.windowHeight);
    canvas.style("mix-blend-mode", "lighten");
    p.colorMode(p.RGB, 255, 255, 255, 100);

    musicVid = p.select('#musicVid');
    psychVid = p.select('#psychVid');
  
  };

  p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);

  p.draw = () => {
    let myMouse = p.constrain(p.mouseX, p.width * 0.2, p.width * 0.8);
    opacity = p.map(p.mouseX, p.width * 0.2, p.width * 0.8, 0, 1);

    musicVid.style("opacity", opacity);
    psychVid.style("opacity", 1 - opacity);
    p.background(0);
    drawNotes();
  };


  // function drawBackground() {
  //   p.background(0);
  //   p.blendMode(p.BLEND);

  //   const mix = p.constrain(p.mouseX / p.width, 0.2, 0.8);

  //   p.push();
  //   p.tint(255, (mix - 0.1) * 200);
  //   p.image(music, p.width / 2, p.height / 2, 1.777777778 * p.height * 0.7, p.height * 0.7);
  //   p.pop();

  //   p.blendMode(p.EXCLUSION);
  //   p.push();
  //   p.tint(255, (0.9 - mix) * 200);
  //   p.image(psych, p.width / 2, p.height / 2, 1.777777778 * p.height * 0.7, p.height * 0.7);
  //   p.pop();
  // }



  function drawGlow(x, y, [r, g, b], radius) {
    const ctx = p.drawingContext;
    // (inner x, inner y, inner radius, outer x, outer y, outer radius)
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 1)`); // solid center
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`); // transparent edge
    ctx.fillStyle = gradient;
    p.circle(x, y, radius * 2); 
  }

  
  function drawNotes() {
    const now = performance.now();
    const queue = window.strudelEvents || [];

    for (let i = queue.length - 1; i >= 0; i--) {
      if (now >= queue[i].fireAt) {
        const [{ midi, voice }] = queue.splice(i, 1);
        notes.push({ midi, voice, born: now });
      }
    }

    notes = notes.filter((n) => now - n.born < NOTE_LIFE_MS);

    p.push();
    p.noStroke();
  
    for (const n of notes) {
      const age = (now - n.born) / NOTE_LIFE_MS; // 0 to 1
      const x = p.width * (0.95 - 0.9 * age);
      const y = p.map(n.midi, 84, 38,
        0,
        p.height / 8);

      let space;
      if (n.voice == "treble") {
        space = 30;
      } else if (n.voice == "bass") {
        space = 7 * p.height / 8 - 10;
      }

      drawGlow(x, y + space, NOTE_COLORS, p.min(50, 50 * age * (1 - age)));
    }
    p.pop();
  }


});