// adapted from https://editor.p5js.org/aferriss/sketches/hlHzkj80Z


let simpleShader;
let bgImg1, bgImg2;
let posX, posY, start;
let mindstart, bodystart, leftBody, rightBody;

async function setup() {
  simpleShader = await loadShader("./js/basic.vert", "./js/basic.frag");
  bgImg1 = await loadImage("../assets/index/HarrietCole.jpg");
  bgImg2 = await loadImage("../assets/index/HelaCells.jpg");

  createCanvas(windowWidth, windowHeight, WEBGL);
  
  imageMode(CENTER);



}

function draw() {
 
 //bg shader
  shader(simpleShader);

  posX = map(mouseX, 0, width, 0 - width / 2, width / 2);
  posY = map(mouseY, 0, height, 0 - height / 2, height / 2);
  const mx = map(posX, 0, width, 0, 1);
  const my = map(posY, 0, height, 0, 1);
  simpleShader.setUniform("uTexture0", bgImg1);
  simpleShader.setUniform("uTexture1", bgImg2);
  simpleShader.setUniform("uScale", [mx, my]);
  rect(0, 0, width, height);


}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// class NewImage {
//   constructor(things, x, y, prob) {
//     this.things = things;
//     this.x = x;
//     this.y = y;
//     this.prob = prob;
//     this.img = things;
//     this.counter = 36;
//     this.duplicates = this.y;
//   }

//   display() {
//     image(this.img, this.x, this.duplicates, 200, 100);
//   }

//   update() {
//     this.counter -= 1;
//   }

//   duplicate() {
//     if (frameCount % 5 === 0) {
//       if (this.prob < 0.5) {
//       this.duplicates += 20;
//     } else {
//       this.duplicates -= 20;
//     }
//   }
//   }

//   isDead() {
//     return this.counter <= 0;
//   }
// }

// class Sprites {
//   constructor(img, x, y) {
//     this.img = img;
//     this.x = x;
//     this.y = y;
//     this.counter = 40;
//     this.animSpeed = 0.25;
//     this.len = this.img.length;
//     this.index = floor(random(this.len));
//   }

//   display() {
//     let index = floor(this.index) % this.len;
//     image(this.img[index], this.x, this.y, 100, 100);
//     this.index += this.animSpeed;
//   }

//   update() {
//     this.counter -= 1;
//   }

//   isDead() {
//     return this.counter <= 0;
//   }
// }
