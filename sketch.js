const pictures = [
  "img/1.jpg",
  "img/2.jpg",
  "img/3.jpg",
  "img/4.jpg",
  "img/5.jpg",
  "img/ovo-agua.jpg",
  "img/ovo-agua2.jpg",
  "img/junção2.jpg",
];

const videoPath = "img/MVI_2488-compressed.mp4";
const fastVideoPlaybackRate = 4;

let images = [];
let slideshowVideo;
let videoReady = false;
let videoDirection = 0;
let currentPicture = 0;
let slideshowStarted = false;
let idleStartedAt = 0;
let lastAutoAdvanceAt = 0;

const idleDelay = 500;
const initialAutoAdvanceInterval = 600;
const fastestAutoAdvanceInterval = 120;

function preload() {
  pictures.forEach((path) => images.push(loadImage(path)));
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  noLoop();
  imageMode(CENTER);
  slideshowVideo = createVideo(videoPath, () => {
    videoReady = true;
    redraw();
  });
  slideshowVideo.hide();
  slideshowVideo.elt.muted = true;
  slideshowVideo.elt.loop = true;
  slideshowVideo.elt.playsInline = true;
  resetIdleTimer();
  setInterval(updateSlideshow, 50);
}

function draw() {
  background(0);

  if (!slideshowStarted) {
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(Math.min(72, Math.max(28, windowWidth * 0.1)));
    fill(255);
    text("break an egg", width / 2, height / 2);
    cursor(isOverIntroText() ? HAND : ARROW);
    return;
  }

  cursor(ARROW);
  if (isVideoSlide()) {
    if (!videoReady) {
      fill(255);
      textAlign(CENTER, CENTER);
      text("Loading video...", width / 2, height / 2);
      return;
    }

    const layout = getPictureLayout({
      width: slideshowVideo.elt.videoWidth,
      height: slideshowVideo.elt.videoHeight,
    });
    image(slideshowVideo, width / 2, height / 2, layout.width, layout.height);
    return;
  }

  const picture = images[currentPicture];
  if (!picture) return;

  const layout = getPictureLayout(picture);
  image(picture, width / 2, height / 2, layout.width, layout.height);
}

function getPictureLayout(picture) {
  const scale = Math.min(
    (width * 0.7) / picture.width,
    (height * 0.7) / picture.height,
  );
  return {
    x: (width - picture.width * scale) / 2,
    y: (height - picture.height * scale) / 2,
    width: picture.width * scale,
    height: picture.height * scale,
  };
}

function isVideoSlide() {
  return currentPicture === images.length;
}

function updateSlideshow() {
  updateIdleSlideshow();
  updateVideoPlayback();
}

function resetIdleTimer() {
  idleStartedAt = millis();
  lastAutoAdvanceAt = idleStartedAt;
}

function updateIdleSlideshow() {
  if (!slideshowStarted || isVideoSlide()) return;

  const picture = images[currentPicture];
  if (!picture) return;

  const layout = getPictureLayout(picture);
  if (
    mouseX < layout.x ||
    mouseX > layout.x + layout.width ||
    mouseY < layout.y ||
    mouseY > layout.y + layout.height
  ) {
    return;
  }

  const now = millis();
  const idleDuration = now - idleStartedAt;
  if (idleDuration < idleDelay) return;

  const activeIdleDuration = idleDuration - idleDelay;
  const interval = Math.max(
    fastestAutoAdvanceInterval,
    initialAutoAdvanceInterval * Math.exp(-activeIdleDuration / 2500),
  );
  if (now - lastAutoAdvanceAt < interval) return;

  const direction = mouseX >= width / 2 ? 1 : -1;
  changeMedia(direction);
  lastAutoAdvanceAt = now;
}

function updateVideoPlayback() {
  if (!slideshowStarted || !isVideoSlide() || !videoReady) return;

  const element = slideshowVideo.elt;
  const layout = getPictureLayout({
    width: element.videoWidth,
    height: element.videoHeight,
  });
  const overVideo =
    mouseX >= layout.x &&
    mouseX <= layout.x + layout.width &&
    mouseY >= layout.y &&
    mouseY <= layout.y + layout.height;
  const reversing = overVideo && mouseX < layout.x + layout.width / 2;
  const now = millis();

  if (reversing) {
    if (videoDirection !== -1) {
      element.pause();
      videoDirection = -1;
      lastVideoUpdateAt = now;
    } else {
      const duration = element.duration;
      if (Number.isFinite(duration) && duration > 0) {
        const elapsed = (now - lastVideoUpdateAt) / 1000;
        const reverseTime =
          element.currentTime - elapsed * fastVideoPlaybackRate;
        element.currentTime =
          (reverseTime % duration + duration) % duration;
      }
      lastVideoUpdateAt = now;
    }
  } else {
    if (videoDirection !== 1 || element.paused) {
      videoDirection = 1;
      lastVideoUpdateAt = now;
      const playPromise = element.play();
      if (playPromise) {
        playPromise.catch((error) =>
          console.error("Unable to play the slideshow video.", error),
        );
      }
    }
    element.playbackRate = overVideo ? fastVideoPlaybackRate : 1;
  }

  redraw();
}

function changeMedia(direction) {
  const mediaCount = images.length + 1;
  const wasVideoSlide = isVideoSlide();
  currentPicture = (currentPicture + direction + mediaCount) % mediaCount;

  if (wasVideoSlide && !isVideoSlide() && slideshowVideo) {
    slideshowVideo.elt.pause();
    videoDirection = 0;
  }

  redraw();
}

function mouseMoved() {
  resetIdleTimer();
}

function mouseDragged() {
  resetIdleTimer();
}

function isOverIntroText() {
  const fontSize = Math.min(72, Math.max(28, windowWidth * 0.1));
  textSize(fontSize);
  textStyle(BOLD);
  return (
    Math.abs(mouseX - width / 2) <= textWidth("break an egg") / 2 &&
    Math.abs(mouseY - height / 2) <= fontSize / 2
  );
}

function mousePressed() {
  if (!slideshowStarted) {
    if (isOverIntroText()) {
      slideshowStarted = true;
      resetIdleTimer();
      redraw();
    }
    return;
  }

  changeMedia(1);
  resetIdleTimer();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  redraw();
}
