// p5 visuals driven by Strudel haps (instance mode, required alongside Strudel).
// Reads window.strudelEvents, which strudel-piece.js fills with one entry per hap:
//   { layer, midi, gain, velocity, pan, color, durationMs, fireAt }
// Layers: talk, treble, bass, saw, zzfx. Each layer has its own shape class.

new p5((p) => {

    const FALLBACK_COLORS = {
        talk: "blue",
        treble: "deeppink",
        bass: "mediumvioletred",
        saw: "lemonchiffon",
        zzfx: "hotpink",
    };

    class NoteShape {
        constructor(hap, now) {
            this.hap = hap;
            this.midi = hap.midi;
            this.gain = hap.gain;
            this.label = hap.label;
            this.born = now;
            this.lifeMs = this.computeLife(hap);
            this.width = p.width;
            this.x = 7 * p.width / 8;
            this.y = p.map(this.midi, 0, 127, p.height / 2 + lineHeight * 60 / 2, p.height / 2 - lineHeight * 67 / 2);
            this.speed = this.width / 325;
            this.r = lineHeight * 2;
            this.color = p.color(FALLBACK_COLORS[this.hap.layer]);
            // this.which = p.int(p.random(this.totalFrames - 1));
            p.textAlign(p.CENTER);
            // this.random = p.int(p.random(30, 60));
            // p.textSize(this.random);
            p.textSize(60);
            console.log(this.width)
        }

        computeLife(hap) {
            return Math.max(0, 1000) * 2;
        }
        fadeCurve(age) {
            return Math.min(age / 3, 1) * (1 - age);
        }

        // 0 at birth, 1 at death.
        age(now) {
            return (now - this.born) / this.lifeMs;
        }

        isDead(now) {
            return this.age(now) > 1;
        }

        colorWithAlpha(alpha) {
            let c;
            try {
                c = p.color(FALLBACK_COLORS[this.hap.layer] || this.hap.color);
            } catch {
                c = p.color(255);
            }
            c.setAlpha(alpha * 30);
            return c;
            console.log(c)
        }


        draw(now) {
            const age = this.age(now);
            this.display(age, this.fadeCurve(age));
        }

        display(age, fade) {
            p.fill(this.colorWithAlpha(100 * fade));
            p.circle(this.x, this.y, 20);

        }
    }

    // Upper band, bright dots.
    class TrebleDot extends NoteShape {
        computeLife(hap) {
            return Math.max(0, 2000) * 2;
        }
        fadeCurve(age) {
            return Math.min(age / 3, 1) * (1 - age);
        }
        display(age, fade) {
            p.noStroke();
            p.fill(this.colorWithAlpha(80 * fade));
            this.x -= this.speed;
            // p.circle(this.x, this.y, this.r );
            p.text("V", this.x, this.y)
        }
    }


    // Lower band, wider and softer.
    class BassBlob extends NoteShape {
        computeLife(hap) {
            return Math.max(0, 2000) * 2;
        }
        fadeCurve(age) {
            return Math.min(age / 3, 1) * (1 - age);
        }
        display(age, fade) {
            p.noStroke();
            p.fill(this.colorWithAlpha(80 * fade));
            this.x -= this.speed;
            p.text("C", this.x, this.y);
            // p.circle(this.x, this.y, this.r);


        }
    }

    // Thin vertical stroke that shrinks toward the middle line.
    class SawStroke extends NoteShape {
        computeLife(hap) {
            return Math.max(0, 2000) * 2;
        }
        fadeCurve(age) {
            return Math.min(age / 3, 1) * (1 - age);
        }
        display(age, fade) {
            p.noStroke();
            p.fill(this.colorWithAlpha(80 * fade));
            this.x -= this.speed;
            // p.circle(this.x, this.y, this.r);
            p.text("R", this.x, this.y)


        }
    }

    // Large soft bloom that grows as it fades.
    class ZzfxBloom extends NoteShape {
        computeLife(hap) {
            return Math.max(0, this.life) * 2;
        }
        fadeCurve(age) {
            return Math.min(age / 3, 1) * (1 - age);
        }
        display(age, fade) {
            p.noStroke();
            p.fill(this.colorWithAlpha(80 * fade));
            this.x -= this.speed;
            // p.circle(this.x, this.y, this.r);
            p.text("N", this.x, this.y)


        }
    }

    // Expanding ring, positioned by pan rather than pitch.
    class TalkRing extends NoteShape {
        computeLife(hap) {
            return Math.max(0, 2000) * 2;
        }
        fadeCurve(age) {
            return Math.min(age / 3, 1) * (1 - age);
        }
        display(age, fade) {
            p.noStroke();
            p.fill(this.colorWithAlpha(80 * fade));
            this.x -= this.speed;
            // p.circle(this.x, this.y, this.r);
            p.push()
            p.textFont("Arial")
            p.textAlign(p.CENTER);
            p.textSize(36);
            p.text(this.label, this.x, this.y)
            p.pop()


        }
    }

    const SHAPES = {
        treble: TrebleDot,
        bass: BassBlob,
        saw: SawStroke,
        zzfx: ZzfxBloom,
        talk: TalkRing,
    };




    class Scene {
        constructor(queue) {
            this.queue = queue;   // shared with strudel-piece.js
            this.shapes = [];
        }

        // Move haps from the queue to live shapes when their time arrives.
        spawn(now) {
            for (let i = this.queue.length - 1; i >= 0; i--) {
                if (now >= this.queue[i].fireAt) {
                    const hap = this.queue.splice(i, 1)[0];
                    const Shape = SHAPES[hap.layer] || NoteShape;
                    this.shapes.push(new Shape(hap, now));
                }
            }
        }

        cull(now) {
            this.shapes = this.shapes.filter((s) => !s.isDead(now - 5000));
        }

        draw(now) {
            for (const s of this.shapes) {
                p.push();            // keep each shape's stroke/fill from leaking
                s.draw(now);
                p.pop();
            }
        }

        update() {
            const now = performance.now();
            this.spawn(now);
            this.cull(now);
            this.draw(now);
        }
    }



    let scene;
    let img, frame;
    let sprites = [];

    let font;

    p.setup = () => {
        // p.imageMode(p.CENTER);
        // img = p.loadImage("helaSpriteSheet.png");
        p.colorMode(p.RGB, 100)

        font = p.loadFont("assets/starthings2.ttf");
        p.textFont(font);
        p.createCanvas(p.windowWidth, p.windowHeight);
        // p.frameRate(30);
        scene = new Scene(window.strudelEvents);
        lineHeight = p.height / 20;
        myGap = lineHeight * 2;
    };

    p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);

    p.draw = () => {
        // img.resize(0, 75);
        p.background(255, 255, 255);


        // bar
        p.push();
        p.strokeWeight(1);
        p.stroke("black");
        for (let gap = 0; gap <= myGap * 3; gap += myGap * 3) {
            for (let yCoord = p.height / 2 - lineHeight * 5 + gap; yCoord <= p.height / 2 - lineHeight / 2 + gap; yCoord += lineHeight) {
                p.line(0, yCoord, p.width, yCoord);
            }
        }
        p.pop();


        scene.update();


    };
});