"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const screen = canvas.parentElement;

const keys = new Set();
const ship = { x: 0, y: 0, radius: 11, speed: 250 };
let width = 0;
let height = 0;
let lastFrame = 0;
let stars = [];

function createStars() {
  const count = Math.floor((width * height) / 6500);
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: Math.random() * 1.4 + 0.3,
    alpha: Math.random() * 0.55 + 0.25,
  }));
}

function resizeCanvas() {
  const bounds = screen.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  if (ship.x === 0 && ship.y === 0) {
    ship.x = width / 2;
    ship.y = height / 2;
  } else {
    ship.x = Math.min(ship.x, width - ship.radius);
    ship.y = Math.min(ship.y, height - ship.radius);
  }

  createStars();
}

function drawScene() {
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#0b1022";
  context.fillRect(0, 0, width, height);

  const glow = context.createRadialGradient(
    width * 0.72,
    height * 0.34,
    0,
    width * 0.72,
    height * 0.34,
    width * 0.72,
  );
  glow.addColorStop(0, "rgba(80, 72, 160, 0.2)");
  glow.addColorStop(1, "rgba(11, 16, 34, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, width, height);

  for (const star of stars) {
    context.globalAlpha = star.alpha;
    context.fillStyle = "#dce3ff";
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  context.strokeStyle = "rgba(142, 151, 210, 0.07)";
  context.lineWidth = 1;
  const gridSize = 48;
  for (let x = width / 2 % gridSize; x < width; x += gridSize) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
  }
  for (let y = height / 2 % gridSize; y < height; y += gridSize) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.stroke();
  }

  const shipGlow = context.createRadialGradient(
    ship.x,
    ship.y,
    0,
    ship.x,
    ship.y,
    30,
  );
  shipGlow.addColorStop(0, "rgba(117, 230, 215, 0.45)");
  shipGlow.addColorStop(1, "rgba(117, 230, 215, 0)");
  context.fillStyle = shipGlow;
  context.beginPath();
  context.arc(ship.x, ship.y, 30, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#9ff5e3";
  context.strokeStyle = "#e1fff8";
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(ship.x + ship.radius, ship.y);
  context.lineTo(ship.x - ship.radius * 0.7, ship.y - ship.radius * 0.75);
  context.lineTo(ship.x - ship.radius * 0.35, ship.y);
  context.lineTo(ship.x - ship.radius * 0.7, ship.y + ship.radius * 0.75);
  context.closePath();
  context.fill();
  context.stroke();
}

function update(time) {
  const delta = Math.min((time - lastFrame) / 1000, 0.05);
  lastFrame = time;

  let dx = 0;
  let dy = 0;
  if (keys.has("ArrowLeft") || keys.has("a")) dx -= 1;
  if (keys.has("ArrowRight") || keys.has("d")) dx += 1;
  if (keys.has("ArrowUp") || keys.has("w")) dy -= 1;
  if (keys.has("ArrowDown") || keys.has("s")) dy += 1;

  if (dx !== 0 || dy !== 0) {
    const length = Math.hypot(dx, dy);
    ship.x += (dx / length) * ship.speed * delta;
    ship.y += (dy / length) * ship.speed * delta;
  }

  ship.x = Math.max(ship.radius, Math.min(width - ship.radius, ship.x));
  ship.y = Math.max(ship.radius, Math.min(height - ship.radius, ship.y));
  drawScene();
  window.requestAnimationFrame(update);
}

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) {
    event.preventDefault();
  }
  keys.add(key);
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys.delete(key);
});

window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
window.requestAnimationFrame(update);
