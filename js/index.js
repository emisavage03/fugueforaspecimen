// adapted from https://editor.p5js.org/aferriss/sketches/hlHzkj80Z


let simpleShader;
let bgImg1, bgImg2;
let posX, posY, start;
let images = [];
let minis = [];
let media;
let randomX, randomY, randomXScale, randomYScale, prob;
let timeReset1 = 0;
let timeReset2 = 0;
let interval1 = 1500;
let interval2 = 2000;
let cellImg, randomX2, randomY2;
let frames = [];
let newSprite = [];
let leftBounds, rightBounds, topBounds, bottomBounds, padding;

async function setup() {
  simpleShader = await loadShader("/js/basic.vert", "/js/basic.frag");
  bgImg1 = await loadImage("/assets/HarrietCole.jpg");
  bgImg2 = await loadImage("/assets/HelaCells.jpg");

  // minis = [];
  // for (let i = 1; i <= 10; i++) {
  //   let img = await loadImage("/assets/mindmatter/smallfugueFigure" + nf(i, 2) + ".gif");
  //   minis.push(img);
  // }
  
  // cellImg = await loadImage("/assets/helaPinkSprites.png");

  createCanvas(windowWidth, windowHeight, WEBGL);
  
  imageMode(CENTER);

  padding = 60;
  leftBounds = 0 - width / 2;
  rightBounds = width/2;
  topBounds = padding - height / 2;
  bottomBounds = height/2 - padding;
  
  frameRate(30);

  // start = select("#start");
  // start.hide();

  // randomX = int(random(100));
  // randomY = int(random(100));
  // media = random(minis);

  // let cellSize = 100;
  // for (let f = 0; f < 15; f++) {
  //   frames.push(cellImg.get(f * cellSize, 0, cellSize, cellSize));
  // }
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

  
  //center text hover
  // if (
  //   mouseX > width / 2 - 300 &&
  //   mouseX < width / 2 + 300 &&
  //   mouseY > height / 2 - 50 &&
  //   mouseY < height / 2 + 50
  // ) {
  //   // start.center();
  //   start.show();
  //   start.style("display", "grid");
  // } else {
  //   start.hide();
  // }
 

// // random media
//   clearDepth();
//   resetShader();
//   noStroke();

  
//   //  fill("blue");
//   //  rectMode(CENTER);
//   // rect(0, 0-5, 600, 100);

//   if (millis() - timeReset1 >= interval1) {

//     //swapped x y bc rotate
//     randomY = random(leftBounds, rightBounds);
//     randomX = random(topBounds, bottomBounds);
//     randomXScale = random(1, 2);
//     randomYScale = random(0.5, 1);
//     media = random(minis);
//     prob = random(); 

//     timeReset1 = millis();
//   }
 
//   if (millis() - timeReset2 >= interval2 + random(10)*1000) {
//     randomX2 = random(leftBounds, rightBounds);
//     randomY2 = random(topBounds, bottomBounds);
//     // newSprite.push(new Sprites(frames, randomX2, randomY2));
    
//     timeReset2 = millis();
//   }


//  push()

//  rotate(PI / 2);
//   scale(randomXScale, randomYScale)
//   for (let i = images.length - 1; i >= 0; i--) {
//     images[i].update();
//     if (images[i].isDead()) {
//       images.splice(i, 1);
//     } else {
//       images[i].display();
//       if (prob < 0.3) {
//       images[i].duplicate();
//       }
//     }
//   }
//   pop();

//   images.push(new NewImage(media, randomX, randomY, prob));

//   push();
//   scale(1.5, 1.5);
//   for (let j = newSprite.length - 1; j >= 0; j--) {
//     newSprite[j].update();
//     if (newSprite[j].isDead()) {
//       newSprite.splice(j, 1);
//     } else {
//       newSprite[j].display();
//     }
//   }
//   pop();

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
