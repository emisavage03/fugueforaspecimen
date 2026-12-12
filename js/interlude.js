let messages = [];
let basicFont;
let posX, posY;
let artifactPoint;

async function setup() {
  createCanvas(windowWidth, windowHeight);
  describe("The phrase 'It doesn't end here.' appearing at random grid positions on a gray background.");
  pickMessages();

  basicFont = await loadFont("../assets/fonts/DeFonte reduced Normale.otf");

}

function draw() {
  background("black");
  textFont(basicFont);
  artifactPoint = height * 0.7 + 25; 

  if (frameCount % 150 === 0) {
    pickMessages(); // change the layout
  }

  for (let m of messages) {
    m.display(); // draw every frame
  }

  if (mouseX < width/2) {
      posX = map(mouseX, 0, width/2, 0, 255);
  } if (mouseX > width/2) {
      posX = map(mouseX, width/2, width, 255, 0);
  } if (mouseY < artifactPoint) {
    posY = map(mouseY, 0, artifactPoint, 0, 255);
  } if (mouseY > artifactPoint) {
    posY = map(mouseY, artifactPoint, height, 255, 0);
  }
   fill(posX, posY);
}

function pickMessages() {
  messages = [];
  for (let i = 10; i < width - 10; i += 115) {
    for (let j = 10; j < height - 10; j += 20) {
      if (random() < 0.2) {
        messages.push(new MyText(i, j, random()));
      }
    }
  }

 
}

class MyText {
  constructor(x, y, textRandom) {
    this.x = x;
    this.y = y;
    this.message1 = "It doesn't end here.";
    this.message2 = "Find the artifacts.";
    this.message = this.message1;
    this.index = 0;
    this.speed = 2;
    this.textRandom = textRandom;
    this.nextTime = millis();
  }

  display() {

    if (this.index < this.message.length && millis() >= this.nextTime) {
      const c = this.message.charAt(this.index);
      this.index++;

      let delay = random(60, 150);
      if (".!?".includes(c)) delay = 800;
      else if (",;:".includes(c)) delay = 500;
      else if (c === "\n") delay = 1000;
      this.nextTime = millis() + delay / this.speed;
    }
    const showCursor =
      this.index < this.message.length || floor(millis() / 500) % 2 === 0;
    const myCursor = showCursor ? "|" : " ";
   

    if (this.textRandom < 0.5) {
        this.message = this.message1;
    } else {
        this.message = this.message2;
    }
    text(this.message.substring(0, this.index) + myCursor, this.x, this.y);
  }
}