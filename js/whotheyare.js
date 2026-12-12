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



// link value -> id of the parent div
const PARENT_IDS = {
  harriet: "#harrietArtifacts",
  henrietta: "#henriettaArtifacts",
};

let items = []; // every quote and image on the page

function setup() {
  noCanvas(); // DOM only

  const pool = [
    ...quotes.map((q) => ({ type: "text", link: q.link, content: q.line })),
    ...images.map((im) => ({ type: "image", link: im.link, content: im.path })),
  ];

  // shuffled so quotes and images are mixed within each div
  for (const data of shuffle(pool)) {
    if (data.type === "image") {
      items.push(new ImageItem(data));
    } else {
      items.push(new TextItem(data));
    }
  }
}

function draw() {
  for (const item of items) {
    item.update();
  }
}

class ArtifactItem {
  constructor(data) {
    this.container = select(PARENT_IDS[data.link]);
  }

  update() {} // static by default

  // add an element to this item's parent div
  attach(element) {
    element.parent(this.container);
    element.addClass("artifact");
  }
}

class TextItem extends ArtifactItem {
  constructor(data) {
    super(data);
    this.message = data.content;
    this.index = 0;
    this.started = false;
    this.nextTime = 0;
    this.speed = 5;

    this.para = createP("");
    this.attach(this.para);
    this.para.style("font-family", "text");
    this.para.style("font-size", "26px");
    this.para.style("line-height", "1.2");
    this.para.style("max-width", "100%");
    this.para.style("margin", "40px");
    this.para.style("color", "var(--accent-color)");
    this.para.style("padding", "10px");
    this.para.style("white-space", "pre-wrap");
    this.para.style("cursor", "pointer");

    // typed text, cursor, then the untyped text (invisible, holds the space)
    this.typed = createSpan("");
    this.cursor = createSpan("|");
    this.rest = createSpan("");
    this.typed.parent(this.para);
    this.cursor.parent(this.para);
    this.rest.parent(this.para);
    this.cursor.style("position", "absolute"); // cursor takes up no width
    this.rest.style("visibility", "hidden");

    this.para.mouseOver(() => this.start());
    this.display();
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.nextTime = millis();
  }

  update() {
    if (this.started && this.index < this.message.length && millis() >= this.nextTime) {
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
      (this.started && this.index < this.message.length) ||
      floor(millis() / 500) % 2 === 0;

    this.typed.elt.textContent = this.message.substring(0, this.index);
    this.rest.elt.textContent = this.message.substring(this.index);
    this.cursor.style("visibility", showCursor ? "visible" : "hidden");
  }
}

class ImageItem extends ArtifactItem {
  constructor(data) {
    super(data);

    this.img = createImg(data.content, "");
    this.attach(this.img);
    this.img.style("display", "block");
    this.img.style("width", "auto");
    this.img.style("height", "auto");
    this.img.style("max-width", "40vw");
    this.img.style("margin", "40px");
  }
}
