const pictures = [
  "img/1.jpg",
  "img/2.jpg",
  "img/3.jpg",
  "img/4.jpg",
  "img/5.jpg",
];

let images = [];
let currentPicture = 0;

function preload() {
  pictures.forEach((path) => images.push(loadImage(path)));
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  noLoop();
  imageMode(CENTER);
}

function draw() {
  background(0);

  const picture = images[currentPicture];
  if (!picture) return;

  const scale = Math.min(
    (windowWidth * 0.9) / picture.width,
    (windowHeight * 0.9) / picture.height,
  );
  image(
    picture,
    windowWidth / 2,
    windowHeight / 2,
    picture.width * scale,
    picture.height * scale,
  );
}

function mousePressed() {
  currentPicture = (currentPicture + 1) % pictures.length;
  redraw();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  redraw();
}
