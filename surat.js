const cover = document.querySelector("#cover");
const letter = document.querySelector("#letter");
const wish = document.querySelector("#wish");
const opener = document.querySelector(".opener");
const musicButton = document.querySelector(".music");
const piano = document.querySelector("#piano");
const audioError = document.querySelector(".audio-error");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

musicButton.addEventListener("click", async () => {
  audioError.textContent = "";
  if (!piano.paused) {
    piano.pause();
    return;
  }
  try {
    piano.volume = .65;
    await piano.play();
  } catch (error) {
    if (error.name !== "AbortError") {
      audioError.textContent = "Musik belum bisa diputar. Coba lagi, ya.";
    }
  }
});

function syncMusic() {
  musicButton.setAttribute("aria-pressed", String(!piano.paused));
}

piano.addEventListener("play", syncMusic);
piano.addEventListener("pause", syncMusic);

function showScene(scene) {
  for (const section of [cover, letter, wish]) {
    section.hidden = section !== scene;
  }
  cover.classList.remove("opening");
  window.scrollTo(0, 0);
  const target = scene === cover ? opener : scene.querySelector("h2");
  target.focus({ preventScroll: true });
}

opener.addEventListener("click", () => {
  if (cover.classList.contains("opening")) return;
  if (reducedMotion.matches) {
    showScene(letter);
    return;
  }
  cover.classList.add("opening");
  celebrate();
  window.setTimeout(() => showScene(letter), 1050);
});

document.querySelector(".close").addEventListener("click", () => showScene(cover));
document.querySelector(".wish-button").addEventListener("click", () => {
  showScene(wish);
  celebrate();
});
document.querySelector(".replay").addEventListener("click", () => showScene(cover));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && cover.hidden) showScene(cover);
});

const canvas = document.querySelector("#fireworks");
const pen = canvas.getContext("2d");
const fireworks = [];
let frame;

function sizeCanvas() {
  const scale = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  pen.setTransform(scale, 0, 0, scale, 0, 0);
}

function burst(x, y, delay) {
  if (reducedMotion.matches || !pen) return;
  if (!frame) sizeCanvas();
  const radius = Math.min(canvas.clientWidth * .24, canvas.clientHeight * .2);
  const start = performance.now() + delay;
  const colors = ["#ffedce", "#f6ba55", "#f87244", "#ffd786"];
  for (let i = 0; i < 70; i++) {
    const angle = Math.random() * 2 * Math.PI;
    const distance = radius * (.3 + Math.random() * .7);
    fireworks.push({
      start, x, y,
      duration: 950 + Math.random() * 900,
      dx: distance * Math.cos(angle),
      dy: distance * Math.sin(angle),
      color: colors[i % colors.length],
      width: .8 + Math.random() * 1.8
    });
  }
  if (!frame) frame = requestAnimationFrame(drawFireworks);
}

function drawFireworks(time) {
  pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  pen.globalCompositeOperation = "lighter";
  pen.lineCap = "round";
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const star = fireworks[i];
    const age = (time - star.start) / star.duration;
    if (age >= 1 || reducedMotion.matches) {
      fireworks.splice(i, 1);
      continue;
    }
    if (age < 0) continue;
    const position = t => {
      const progress = 1 - (1 - t) ** 3;
      return [star.x + star.dx * progress, star.y + star.dy * progress + t * t * 85];
    };
    pen.strokeStyle = star.color;
    pen.lineWidth = star.width * (1 - age * .5);
    pen.globalAlpha = (1 - age) * (.8 + .2 * Math.cos(age * 42));
    pen.beginPath();
    pen.moveTo(...position(Math.max(0, age - .041)));
    pen.lineTo(...position(age));
    pen.stroke();
  }
  frame = fireworks.length ? requestAnimationFrame(drawFireworks) : null;
}

function celebrate() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  burst(width * .19, height * .34, 100);
  burst(width * .82, height * .23, 470);
  burst(width * .84, height * .56, 930);
  burst(width * .11, height * .22, 1420);
}

document.querySelector(".light-sky").addEventListener("click", event => {
  if (event.detail === 0) celebrate();
  else burst(event.clientX, event.clientY, 0);
});
