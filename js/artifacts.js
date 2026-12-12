const quotes = [
  { link: "henrietta", line: ">> But maybe I'll come back as some HeLa cells like my mother, that way we can do good out there in the world.\n>> I think I'd like that."},
  { link: "henrietta", line: ">> You believe Henrietta is in those cells?\nHe smiled and looked down his nose as me like, SILLY CHILD.\n>> Those cells ARE Henrietta."},
  { link: "henrietta", line: "But those patients had one thing going for them that Henrietta didn't: They were alive. And the dead have no right to privacy--even if part of them is still alive."},
  { link: "henrietta", line: "From the moment the COLLIER's article appeared until the seventies, the woman behind the HeLa cells would be known most often as Helen Lane, and sometimes Helen Larson, but never as Henrietta Lacks."},
  { link: "henrietta", line: ">> Henrietta is still a miserable specimen.\n>> She groans.\n>> She is constantly nauseated and claims she vomits everything she eats.\n>> Patient is acutely upset... very anxious.\n>> As far as I can see we are doing all that can be done."},
  { link: "harriet", line: "It is possible at the very same time to see an individual human's tissue and know that it came from a real, once living person...\nIt is now even possible to identify her by name and to feel sadness, even grief, at the idea she was abused beyond death."},
  { link: "harriet", line: "As it was dissected and mounted, Harriet Cole's nervous system ceased being Harriet Cole's and became simply Human.\nNo longer black and female, it was thus simultaneously dehumanised and Humanised; less person, more universal object."},
  { link: "henrietta", line: "That lady has achieved true immortality, both in the test-tube and in the hearts and minds of scientists the world over, since the value of HeLa cells in research, diagnosis, etc., is inestimable. Yet we do not know her name!"},
  { link: "henrietta", line: "Does anyone know for sure? Would it be contrary to medical ethics in the HeLa cell's coming-of-age year to authenticate the name and let He... La... enjoy the fame she so richly deserves?"},
  { link: "harriet", line: "Harriet Cole was a poor, ignorant negro woman, age 36 years, with no superfluous flesh or fat. Anatomically perfect. She had greatness and world-renown forced upon her after death, by yielding up her entire Cerebro-Spinal Nervous System under the deft touch of the World's greatest Anatomist."},
  { link: "harriet", line: 'When "Harriet" became no more than a pair of eyes, a dura mater, a spinal cord and a lacework of branching nerves, Dr. Weaver stiffened her with white paint, pinned her to a board.'},
  { link: "harriet", line: "There are very few facts known about Harriet Cole. A century's worth of unconfirmable stories continue to complicate the understanding of the \"Harriet\" specimen's origin story."},
  { link: "henrietta", line: ">> Can you tell me anything about what she was like?\n>> Well, she was a...\n>> You don't remember anything?\n>> No, I really don't.\n>> But you remember her tumor, right?\n>> Oh, absolutely."},
  { link: "henrietta", line: ">> What's she look like?\n>> I couldn't look at her face. I couldn't look at her. The only thing I looked at were her toes and they had chip nail polish on em. And that was really like, \"Oh, this is a real person.\""},
  { link: "henrietta", line: ">> And somewhere along the way, scientists discover that HeLa is so aggressive that she's actually been contaminating and taking over all of these other cell lines.\n>> Well, you just said SHE, but I get your point."},
  { link: "henrietta", line: ">> They're sort of neon green in this particular case because of the way they were stained and projected. So they're very ethereal looking. They're very sort of, they're, they glow, you know? I mean, when you think about angels, right? You think of something glowing."},
  { link: "harriet", line: "Communities of color existed with a vivid heritage of NIGHT DOCTORS who appropriated both the dead for dissection and the living for experiments well into the twentieth century."},
  { link: "harriet", line: "There was no mention of any religious service, no mourners saying goodbye to their friend or kin, no marker on her gravesite."},
  { link: "harriet", line: "We found no reference by Weaver to her work at Hahnemann College, her race, her last name or her request that she wanted to bequeath her body to the anatomists."},
  { link: "harriet", line: "Reckoning with the dead and their remains continues to challenge our collective thinking about what the living owe the dead, especially the unconsenting and exploited dead."},
  { link: "henrietta", line: "Philosophically, we wonder if Henrietta Lacks has achieved a kind of corporeal immortality through her eponymous cell line."},
  { link: "henrietta", line: "Physicians are accustomed to explaining things in terms of foodstuff, as for example, a tumor as big as an apple. In this case, the plaque of tissue resembled grape Jello."},
];

const images = [
  { link: "harriet", path: "../assets/artifacts/harrietArtifact01.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact02.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact03.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact04.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact05.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact06.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact07.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact08.jpg" },
  { link: "harriet", path: "../assets/artifacts/harrietArtifact09.png" },
  { link: "henrietta", path: "../assets/artifacts/henriettaArtifact01.jpg" },
  { link: "henrietta", path: "../assets/artifacts/henriettaArtifact02.jpg" },
  { link: "henrietta", path: "../assets/artifacts/henriettaArtifact03.jpeg" },
  { link: "henrietta", path: "../assets/artifacts/henriettaArtifact04.png" },
  { link: "henrietta", path: "../assets/artifacts/henriettaArtifact05.png" },
  { link: "henrietta", path: "../assets/artifacts/henriettaArtifact06.png" },
];

const SPAWN_INTERVAL = 2500; // ms between new items
const BOX_WIDTH = 420; // widest an item can be (text: max-width 400 + padding 30 * 2)
const IMG_MAX_WIDTH = 300; // px
const IMG_MAX_HEIGHT = 300; // px
const IMG_START_Y = -350; // images start this far above the top of the window

let pool = []; // every quote and image in one list
let order = []; // shuffled copy of pool, consumed one item per spawn
let orderIndex = 0;
let items = []; // falling items currently on screen
let lastSpawn = 0;

function setup() {
  noCanvas(); // DOM only

  pool = [
    ...quotes.map((q) => ({ type: "text", link: q.link, content: q.line })),
    ...images.map((im) => ({ type: "image", link: im.link, content: im.path })),
  ];
  reshuffle();
  spawnItem();
}

function draw() {
  if (millis() - lastSpawn >= SPAWN_INTERVAL) {
    spawnItem();
  }

  for (let i = items.length - 1; i >= 0; i--) {
    items[i].update();
    if (items[i].isOffscreen()) {
      items[i].remove();
      items.splice(i, 1);
    }
  }
}

function reshuffle() {
  const last = order.length > 0 ? order[order.length - 1] : null;
  order = shuffle([...pool]);
  orderIndex = 0;

  if (last && order.length > 1 && order[0] === last) {
    const swap = floor(random(1, order.length));
    [order[0], order[swap]] = [order[swap], order[0]];
  }
}

function spawnItem() {
  if (orderIndex >= order.length) reshuffle();
  const data = order[orderIndex++];

  const x = random(0, max(0, windowWidth - BOX_WIDTH));
  if (data.type === "image") {
    items.push(new ImageItem(data, x, IMG_START_Y));
  } else {
    items.push(new TextItem(data, x, -100));
  }
  lastSpawn = millis();
}

class FallingItem {
  constructor(data, x, y) {
    this.x = x;
    this.y = y;
    this.fallSpeed = 1;

    this.anchor = createA("whotheyare.html", "");
    this.anchor.addClass("artifact");
    this.anchor.style("display", "block");
    this.anchor.style("text-decoration", "none");
    this.anchor.position(this.x, this.y);
  }

  update() {
    this.y += this.fallSpeed;
    this.anchor.position(this.x, this.y);
  }

  isOffscreen() {
    return this.y > windowHeight;
  }

  remove() {
    this.anchor.removeClass("artifact");
    this.anchor.remove(); 
  }
}

class TextItem extends FallingItem {
  constructor(data, x, y) {
    super(data, x, y);
    this.message = data.content;
    this.index = 0;
    this.nextTime = millis();
    this.speed = 5; 

    this.para = createP("");
    this.para.parent(this.anchor);
    this.para.style("font-family", "text");
    this.para.style("font-size", "26px");
    this.para.style("line-height", "1.2");
    this.para.style("max-width", "400px");
    this.para.style("margin", "40px");
    this.para.style("color", "var(--accent-color)");
    this.para.style("padding", "10px");
    this.para.style("white-space", "pre-wrap"); 
  }

  update() {
    super.update();

    if (this.index < this.message.length && millis() >= this.nextTime) {
      const c = this.message.charAt(this.index);
      this.index++;

      let delay = random(60, 150);
      if (".!?".includes(c)) delay = 800;
      else if (",;:".includes(c)) delay = 500;
      else if (c === "\n") delay = 1000;
      this.nextTime = millis() + delay / this.speed;
    }

    this.display();
  }

  display() {
    const showCursor =
      this.index < this.message.length || floor(millis() / 500) % 2 === 0;
    const myCursor = showCursor ? "|" : " ";
    this.para.elt.textContent = this.message.substring(0, this.index) + myCursor;
  }
}

class ImageItem extends FallingItem {
  constructor(data, x, y) {
    super(data, x, y);

    this.img = createImg(data.content, "");
    this.img.parent(this.anchor);
    this.img.style("display", "block");
    this.img.style("width", "auto");
    this.img.style("height", "auto");
    this.img.style("max-width", IMG_MAX_WIDTH + "px");
    this.img.style("max-height", IMG_MAX_HEIGHT + "px");
    this.img.style("margin", "40px");
  }
}
