"use strict";

const canvas = document.querySelector("#game-canvas");
const context = canvas.getContext("2d");
const screen = canvas.parentElement;
const menuOverlay = document.querySelector("#menu-overlay");
const menuHome = document.querySelector("#menu-home");
const instructionsPanel = document.querySelector("#instructions-panel");
const levelsPanel = document.querySelector("#levels-panel");
const playButton = document.querySelector("#play-button");
const launchLevelButton = document.querySelector("#launch-level-button");
const soundButton = document.querySelector("#sound-button");
const soundState = document.querySelector("#sound-state");
const gameSoundButton = document.querySelector("#game-sound-button");
const gameSoundState = document.querySelector("#game-sound-state");
const gameHud = document.querySelector("#game-hud");
const hudLevel = document.querySelector("#hud-level");
const hudScore = document.querySelector("#hud-score");
const hudTimer = document.querySelector("#hud-timer");
const hudSpeed = document.querySelector("#hud-speed");
const hudCollisions = document.querySelector("#hud-collisions");
const hudTide = document.querySelector("#hud-tide");
const hudPower = document.querySelector("#hud-power");
const hudPowerFill = document.querySelector("#hud-power-fill");
const hudPowerTrack = document.querySelector(".hud-power__track");
const rheostatControl = document.querySelector("#rheostat-control");
const rheostatSlider = document.querySelector("#rheostat-alignment");
const rheostatAlignmentValue = document.querySelector("#rheostat-alignment-value");
const rheostatShadowZone = document.querySelector("#rheostat-shadow-zone");
const rheostatSpeed = document.querySelector("#rheostat-speed");
const rheostatPower = document.querySelector("#rheostat-power");
const rheostatControlLabel = document.querySelector("#rheostat-control-label");
const secondaryRheostatControl = document.querySelector("#rheostat-secondary-control");
const secondaryRheostatSlider = document.querySelector("#rheostat-alignment-secondary");
const secondaryRheostatAlignmentValue = document.querySelector("#rheostat-alignment-value-secondary");
const secondaryRheostatShadowZone = document.querySelector("#rheostat-shadow-zone-secondary");
const secondaryRheostatSpeed = document.querySelector("#rheostat-speed-secondary");
const secondaryRheostatPower = document.querySelector("#rheostat-power-secondary");
const tutorialPanel = document.querySelector("#tutorial-guide");
const tutorialStepLabel = document.querySelector("#tutorial-step-label");
const tutorialStepTitle = document.querySelector("#tutorial-step-title");
const tutorialStepCopy = document.querySelector("#tutorial-step-copy");
const tutorialNextButton = document.querySelector("#tutorial-next");
const tutorialSkipButton = document.querySelector("#tutorial-skip");
const levelObjectives = document.querySelector("#level-objectives");
const objectiveScore = document.querySelector("#objective-score");
const objectiveScoreProgress = document.querySelector("#objective-score-progress");
const objectiveTime = document.querySelector("#objective-time");
const objectiveCollisions = document.querySelector("#objective-collisions");
const pauseButton = document.querySelector("#pause-button");
const touchControls = document.querySelector("#touch-controls");
const pauseOverlay = document.querySelector("#pause-overlay");
const resumeButton = document.querySelector("#resume-button");
const pauseRestartButton = document.querySelector("#pause-restart-button");
const pauseMenuButton = document.querySelector("#pause-menu-button");
const levelResult = document.querySelector("#level-result");
const levelResultEyebrow = document.querySelector("#level-result-eyebrow");
const levelResultTitle = document.querySelector("#level-result-title");
const levelResultCopy = document.querySelector("#level-result-copy");
const levelResultStats = document.querySelector("#level-result-stats");
const retryLevelButton = document.querySelector("#retry-level-button");
const resultMenuButton = document.querySelector("#result-menu-button");
const sceneWidth = 960;
const sceneHeight = 540;
const eclipseCycleDuration = 36;
const penumbraRadius = 230;
const umbraRadius = 70;
const tidePhaseDuration = 12;
const levelTwoEclipseCycleDuration = 18;
const levelTwoTidePhaseDuration = 6;
const levelTwoFlowCycleDuration = 8;
const levelTwoFlowSwing = 0.25;
const levelTwoCargoSpeedFactor = 1.2;
const levelOneDuration = 60;
const levelOneScoreTarget = 250;
const levelOneCollisionLimit = 3;
const conveyorLanes = [
  {
    controlIndex: 0,
    x: 202,
    y: 379,
    width: 556,
    height: 31,
    direction: 1,
    gap: 64,
    beltOffset: 0,
    items: [
      {
        id: "upper-crate",
        x: 250,
        width: 26,
        height: 19,
        speed: 25,
        type: "crate",
        collisionRadius: 16,
        knockback: 18,
        collisionCooldownDuration: 0.8,
        collisionCooldown: 0,
        hitFlash: 0,
        colliding: false,
        warningLevel: 0,
      },
      {
        id: "upper-core",
        x: 525,
        width: 22,
        height: 21,
        speed: 36,
        type: "core",
        collisionRadius: 12,
        knockback: 10,
        collisionCooldownDuration: 0.5,
        collisionCooldown: 0,
        hitFlash: 0,
        colliding: false,
        warningLevel: 0,
      },
    ],
  },
  {
    controlIndex: 1,
    x: 152,
    y: 424,
    width: 656,
    height: 34,
    direction: -1,
    gap: 64,
    beltOffset: 0,
    items: [
      {
        id: "lower-core",
        x: 228,
        width: 22,
        height: 23,
        speed: 45,
        type: "core",
        collisionRadius: 14,
        knockback: 14,
        collisionCooldownDuration: 0.65,
        collisionCooldown: 0,
        hitFlash: 0,
        colliding: false,
        warningLevel: 0,
      },
      {
        id: "lower-crate",
        x: 558,
        width: 29,
        height: 20,
        speed: 57,
        type: "crate",
        collisionRadius: 18,
        knockback: 22,
        collisionCooldownDuration: 1,
        collisionCooldown: 0,
        hitFlash: 0,
        colliding: false,
        warningLevel: 0,
      },
    ],
  },
];

function createCargoItem(id, x, width, height, speed, type, collisionRadius, knockback, cooldown) {
  return {
    id,
    x,
    width,
    height,
    speed,
    type,
    collisionRadius,
    knockback,
    collisionCooldownDuration: cooldown,
    collisionCooldown: 0,
    hitFlash: 0,
    colliding: false,
    warningLevel: 0,
  };
}

const levelTwoLanes = conveyorLanes.map((lane, index) => ({
  ...lane,
  items: [
    ...lane.items.map((item) => ({ ...item, id: `level-02-${item.id}` })),
    ...(index === 0
      ? [
          createCargoItem("level-02-upper-core", 390, 21, 21, 42, "core", 14, 12, 0.65),
          createCargoItem("level-02-upper-crate", 665, 27, 20, 22, "crate", 16, 18, 0.8),
        ]
      : [
          createCargoItem("level-02-lower-crate", 382, 28, 20, 51, "crate", 17, 20, 0.85),
          createCargoItem("level-02-lower-core", 700, 22, 23, 39, "core", 14, 13, 0.6),
        ]),
  ],
}));
const initialCargoPositions = new Map(
  [...conveyorLanes, ...levelTwoLanes].flatMap((lane) =>
    lane.items.map((item) => [item.id, item.x]),
  ),
);

const tutorialLanes = [conveyorLanes[0]];
const tutorialSteps = [
  {
    label: "LESSON 1 / 3 · CONTROLS",
    title: "Align the rheostat",
    copy: "Press R, then use ←/→, +/- or the slider to tune. Watch belt speed and power change.",
  },
  {
    label: "LESSON 2 / 3 · CARGO",
    title: "Watch the warning lights",
    copy: "One belt carries two cargo types. Amber ! means a collision is near. Move toward UMBRA to slow the current.",
  },
  {
    label: "LESSON 3 / 3 · SAFE FLIGHT",
    title: "Avoid collisions",
    copy: "When warned, slow the belt and steer clear with WASD or arrows. Avoid cargo and observatory edges.",
  },
];

const keys = new Set();
const collisionContacts = new Set();
const cargoCollisionCooldowns = new Map();
const drone = { x: 480, y: 344, radius: 11, speed: 220, angle: 0 };
const GAME_STATES = Object.freeze({
  START: "start",
  PLAYING: "playing",
  PAUSED: "paused",
  LEVEL_COMPLETED: "level-completed",
  GAME_OVER: "game-over",
});
let gameState = GAME_STATES.START;
let soundEnabled = false;
let audioContext = null;
let masterGain = null;
let musicGainNode = null;
let musicOscillators = [];
let musicTimer = null;
let conveyorNoiseSource = null;
let conveyorNoiseFilter = null;
let conveyorNoiseGain = null;
let conveyorHumOscillator = null;
let conveyorHumGain = null;
let musicNoteIndex = 0;
let lastRheostatSoundTime = 0;
let lastWarningSoundTime = 0;
let selectedLevel = "01";
let elapsedSeconds = 0;
let score = 0;
let scoreDistance = 0;
let collisionCount = 0;
let levelOneElapsed = 0;
let conveyorSpeed = 1.2;
let secondaryConveyorSpeed = 1.2;
let alignment = 50;
let secondaryAlignment = 50;
let activeRheostat = 0;
let eclipseElapsed = 0;
let hudUpdateElapsed = 0;
let tutorialStep = 0;
let width = 0;
let height = 0;
let lastFrame = 0;
let stars = [];

function createStars() {
  let seed = 4207;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  stars = Array.from({ length: 190 }, () => ({
    x: random() * sceneWidth,
    y: random() * 440,
    radius: random() * 1.25 + 0.3,
    alpha: random() * 0.55 + 0.2,
    phase: random() * Math.PI * 2,
  }));
}

function resizeCanvas() {
  const bounds = screen.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  width = bounds.width;
  height = bounds.height;
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  const scale = Math.min(canvas.width / sceneWidth, canvas.height / sceneHeight);
  const offsetX = (canvas.width - sceneWidth * scale) / 2;
  const offsetY = (canvas.height - sceneHeight * scale) / 2;
  context.setTransform(scale, 0, 0, scale, offsetX, offsetY);
}

function roundedRect(x, y, w, h, radius, fill, stroke, lineWidth = 1) {
  context.beginPath();
  context.roundRect(x, y, w, h, radius);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = lineWidth;
    context.stroke();
  }
}

function line(x1, y1, x2, y2, color, lineWidth = 1) {
  context.beginPath();
  context.moveTo(x1, y1);
  context.lineTo(x2, y2);
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.stroke();
}

function getEclipseShadowState() {
  const cycleDuration = selectedLevel === "02"
    ? levelTwoEclipseCycleDuration
    : eclipseCycleDuration;
  const cyclePosition = (eclipseElapsed % cycleDuration) / cycleDuration;
  const travelDistance = sceneWidth + penumbraRadius * 2;
  const shadowX = -penumbraRadius + cyclePosition * travelDistance;
  const distanceFromRheostat = Math.abs(shadowX - sceneWidth / 2);

  if (distanceFromRheostat <= umbraRadius) {
    return { x: shadowX, zone: "Umbra", efficiency: 0.58 };
  }
  if (distanceFromRheostat < penumbraRadius) {
    const progress = (distanceFromRheostat - umbraRadius) / (penumbraRadius - umbraRadius);
    const easedProgress = progress * progress * (3 - 2 * progress);
    return { x: shadowX, zone: "Penumbra", efficiency: 0.58 + easedProgress * 0.42 };
  }
  return { x: shadowX, zone: "Sunlight", efficiency: 1 };
}

function getTideState() {
  const phaseDuration = selectedLevel === "02"
    ? levelTwoTidePhaseDuration
    : tidePhaseDuration;
  const isFlood = Math.floor(elapsedSeconds / phaseDuration) % 2 === 0;
  return {
    name: isFlood ? "Flood" : "Ebb",
    directionMultiplier: isFlood ? 1 : -1,
  };
}

function getLaneDirection(lane) {
  return lane.direction * getTideState().directionMultiplier;
}

function drawSolarShadow(time) {
  const shadow = getEclipseShadowState();
  const shadowIntensity = 0.94 + Math.sin(time * 0.0007) * 0.04;
  const penumbra = context.createLinearGradient(
    shadow.x - penumbraRadius,
    0,
    shadow.x + penumbraRadius,
    0,
  );
  penumbra.addColorStop(0, "rgba(46, 55, 87, 0)");
  penumbra.addColorStop(0.18, `rgba(37, 46, 78, ${0.08 * shadowIntensity})`);
  penumbra.addColorStop(0.38, `rgba(29, 37, 68, ${0.2 * shadowIntensity})`);
  penumbra.addColorStop(0.62, `rgba(29, 37, 68, ${0.2 * shadowIntensity})`);
  penumbra.addColorStop(0.82, `rgba(37, 46, 78, ${0.08 * shadowIntensity})`);
  penumbra.addColorStop(1, "rgba(46, 55, 87, 0)");
  context.fillStyle = penumbra;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  const umbra = context.createLinearGradient(
    shadow.x - umbraRadius,
    0,
    shadow.x + umbraRadius,
    0,
  );
  umbra.addColorStop(0, "rgba(15, 19, 39, 0)");
  umbra.addColorStop(0.25, `rgba(15, 19, 39, ${0.28 * shadowIntensity})`);
  umbra.addColorStop(0.5, `rgba(12, 16, 34, ${0.46 * shadowIntensity})`);
  umbra.addColorStop(0.75, `rgba(15, 19, 39, ${0.28 * shadowIntensity})`);
  umbra.addColorStop(1, "rgba(15, 19, 39, 0)");
  context.fillStyle = umbra;
  context.fillRect(0, 0, sceneWidth, sceneHeight);
}

function drawBackground(time) {
  const sky = context.createLinearGradient(0, 0, 0, sceneHeight);
  sky.addColorStop(0, "#111425");
  sky.addColorStop(0.55, "#171927");
  sky.addColorStop(1, "#10121b");
  context.fillStyle = sky;
  context.fillRect(0, 0, sceneWidth, sceneHeight);

  const eclipseGlow = context.createRadialGradient(480, 152, 8, 480, 152, 300);
  eclipseGlow.addColorStop(0, "rgba(231, 153, 94, 0.19)");
  eclipseGlow.addColorStop(0.35, "rgba(151, 92, 96, 0.1)");
  eclipseGlow.addColorStop(1, "rgba(48, 48, 73, 0)");
  context.fillStyle = eclipseGlow;
  context.fillRect(120, 0, 720, 440);

  for (const star of stars) {
    const shimmer = 0.76 + Math.sin(time * 0.0012 + star.phase) * 0.24;
    context.globalAlpha = star.alpha * shimmer;
    context.fillStyle = star.radius > 1.15 ? "#f8dfba" : "#cbd4e4";
    context.beginPath();
    context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;

  drawEclipse(time);
}

function drawEclipse(time) {
  const pulse = 1 + Math.sin(time * 0.00055) * 0.012;
  const halo = context.createRadialGradient(480, 152, 55, 480, 152, 118);
  halo.addColorStop(0, "rgba(247, 190, 130, 0.26)");
  halo.addColorStop(0.58, "rgba(229, 151, 111, 0.12)");
  halo.addColorStop(1, "rgba(229, 151, 111, 0)");
  context.fillStyle = halo;
  context.beginPath();
  context.arc(480, 152, 118, 0, Math.PI * 2);
  context.fill();

  context.save();
  context.translate(480, 152);
  context.scale(pulse, pulse);
  context.beginPath();
  context.arc(0, 0, 61, 0, Math.PI * 2);
  context.fillStyle = "#e5aa78";
  context.shadowColor = "rgba(247, 171, 120, 0.85)";
  context.shadowBlur = 28;
  context.fill();
  context.shadowBlur = 0;

  context.beginPath();
  context.arc(9, -5, 58, 0, Math.PI * 2);
  context.fillStyle = "#111321";
  context.fill();

  context.beginPath();
  context.arc(0, 0, 67, -2.35, 0.82);
  context.strokeStyle = "rgba(255, 212, 157, 0.68)";
  context.lineWidth = 1.5;
  context.stroke();
  context.restore();

  context.beginPath();
  context.ellipse(480, 152, 112, 22, 0, 0, Math.PI * 2);
  context.strokeStyle = "rgba(226, 172, 137, 0.18)";
  context.lineWidth = 1;
  context.stroke();
}

function drawDome() {
  context.save();
  context.beginPath();
  context.ellipse(480, 474, 456, 425, 0, Math.PI, Math.PI * 2);
  context.strokeStyle = "rgba(194, 193, 197, 0.55)";
  context.lineWidth = 13;
  context.stroke();

  context.beginPath();
  context.ellipse(480, 474, 442, 411, 0, Math.PI, Math.PI * 2);
  context.strokeStyle = "rgba(93, 105, 127, 0.58)";
  context.lineWidth = 2;
  context.stroke();

  context.beginPath();
  context.ellipse(480, 474, 426, 396, 0, Math.PI, Math.PI * 2);
  context.strokeStyle = "rgba(101, 111, 132, 0.25)";
  context.lineWidth = 1;
  context.stroke();

  for (let index = 1; index < 14; index += 1) {
    const angle = Math.PI + (index / 14) * Math.PI;
    const x = 480 + Math.cos(angle) * 450;
    const y = 474 + Math.sin(angle) * 420;
    line(480, 473, x, y, "rgba(142, 151, 168, 0.2)", index % 3 === 0 ? 2 : 1);
    context.beginPath();
    context.arc(x, y, 3, 0, Math.PI * 2);
    context.fillStyle = "rgba(213, 173, 125, 0.58)";
    context.fill();
  }

  for (let index = 0; index < 6; index += 1) {
    const x = 178 + index * 120;
    context.beginPath();
    context.ellipse(x, 475, 145 + index * 8, 398 - index * 5, 0, Math.PI, Math.PI * 2);
    context.strokeStyle = "rgba(112, 125, 144, 0.11)";
    context.lineWidth = 1;
    context.stroke();
  }

  context.restore();
}

function drawGear(x, y, radius, rotation, color) {
  const teeth = 12;
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.beginPath();
  for (let index = 0; index < teeth * 4; index += 1) {
    const angle = (index / (teeth * 4)) * Math.PI * 2;
    const pointRadius = index % 4 === 0 || index % 4 === 1 ? radius : radius * 0.79;
    const pointX = Math.cos(angle) * pointRadius;
    const pointY = Math.sin(angle) * pointRadius;
    if (index === 0) context.moveTo(pointX, pointY);
    else context.lineTo(pointX, pointY);
  }
  context.closePath();
  context.fillStyle = "rgba(26, 31, 43, 0.96)";
  context.fill();
  context.strokeStyle = color;
  context.lineWidth = 2;
  context.stroke();

  context.beginPath();
  context.arc(0, 0, radius * 0.47, 0, Math.PI * 2);
  context.strokeStyle = "rgba(172, 179, 185, 0.52)";
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
  for (let index = 0; index < 4; index += 1) {
    const angle = (index / 4) * Math.PI * 2;
    line(0, 0, Math.cos(angle) * radius * 0.43, Math.sin(angle) * radius * 0.43, "rgba(190, 190, 184, 0.46)", 2);
  }
  context.restore();
}

function drawBalcony(mirrored) {
  context.save();
  if (mirrored) {
    context.translate(sceneWidth, 0);
    context.scale(-1, 1);
  }

  roundedRect(-12, 294, 264, 42, 4, "#252a35", "#596170", 1);
  roundedRect(-8, 286, 260, 12, 3, "#454a53", "#a4a19a", 1);
  line(4, 288, 238, 288, "#d5b27f", 2);
  line(0, 312, 246, 312, "rgba(206, 177, 132, 0.36)", 1);
  for (let x = 14; x < 244; x += 28) {
    line(x, 270, x, 286, "rgba(182, 183, 180, 0.74)", 2);
    context.beginPath();
    context.arc(x, 286, 2, 0, Math.PI * 2);
    context.fillStyle = "#d1b587";
    context.fill();
  }
  line(12, 270, 242, 270, "#96989b", 3);

  roundedRect(28, 202, 48, 83, 5, "#303541", "#727982", 2);
  roundedRect(35, 211, 34, 41, 3, "#1a202b", "#626d77", 1);
  line(41, 218, 63, 218, "rgba(130, 214, 208, 0.72)", 2);
  line(41, 225, 58, 225, "rgba(130, 214, 208, 0.3)", 2);
  line(52, 202, 52, 184, "#8d9297", 2);
  context.beginPath();
  context.arc(52, 182, 4, 0, Math.PI * 2);
  context.fillStyle = "#d8b27f";
  context.fill();

  roundedRect(113, 250, 88, 34, 6, "#353a44", "#84888d", 2);
  context.beginPath();
  context.arc(158, 252, 16, Math.PI, Math.PI * 2);
  context.fillStyle = "#252a34";
  context.fill();
  context.strokeStyle = "#a6a19a";
  context.lineWidth = 2;
  context.stroke();
  context.beginPath();
  context.arc(158, 252, 8, 0, Math.PI * 2);
  context.fillStyle = "#88c4c0";
  context.shadowColor = "rgba(105, 210, 205, 0.7)";
  context.shadowBlur = 10;
  context.fill();
  context.shadowBlur = 0;

  line(116, 278, 116, 291, "#8b9094", 3);
  line(198, 278, 198, 291, "#8b9094", 3);
  drawGear(98, 326, 26, 0.12, "#8c9295");
  context.restore();
}

function drawLevelTwoBalconyStructures() {
  for (const x of [224, 576]) {
    const width = 160;
    roundedRect(x, 347, width, 9, 2, "#333a46", "#a49b88", 1.5);
    line(x + 4, 346, x + width - 4, 346, "#d0b184", 2);

    for (let postX = x + 8; postX < x + width; postX += 16) {
      line(postX, 333, postX, 346, "rgba(197, 197, 187, 0.72)", 1.5);
    }
    line(x + 4, 333, x + width - 4, 333, "#858c94", 2);

    for (const supportX of [x + 14, x + width - 14]) {
      line(supportX, 356, supportX, 376, "#858c94", 3);
      line(supportX, 359, supportX + (supportX < x + width / 2 ? 18 : -18), 376, "#606975", 2);
      roundedRect(supportX - 5, 374, 10, 4, 1, "#b08e62");
    }

    roundedRect(x + 52, 313, 56, 12, 3, "#292f3a", "#777d84", 1.5);
    roundedRect(x + 59, 316, 42, 5, 2, "#131b27", "#9d8b6d", 1);
    line(x + 60, 325, x + 49, 333, "#777e83", 2);
    line(x + 100, 325, x + 111, 333, "#777e83", 2);
    drawGear(x + 80, 305, 10, 0.2, "#a58b68");
  }
}

function drawSupportMachinery(time) {
  for (const x of [72, 888]) {
    roundedRect(x - 25, 339, 50, 130, 5, "#272d39", "#636d78", 2);
    roundedRect(x - 18, 351, 36, 44, 3, "#151b27", "#58636e", 1);
    line(x - 10, 359, x + 10, 359, "rgba(135, 205, 192, 0.72)", 2);
    line(x - 10, 368, x + 5, 368, "rgba(135, 205, 192, 0.3)", 2);
    line(x - 23, 410, x + 23, 410, "#a58b68", 2);
    drawGear(x, 435, 24, time * 0.0003 * (x < 480 ? 1 : -1), "#9a8d77");
    roundedRect(x - 31, 466, 62, 18, 3, "#3d424b", "#737982", 1);
  }

  roundedRect(392, 322, 176, 44, 6, "#303541", "#85868a", 2);
  roundedRect(405, 330, 150, 25, 4, "#181e2a", "#636c75", 1);
  for (let index = 0; index < 7; index += 1) {
    const x = 415 + index * 19;
    const indicatorColor = index === 3 ? "#e5b57a" : "#82c5be";
    const pulse = 0.78 + Math.sin(time * 0.003 + index * 0.7) * 0.22;
    context.save();
    context.globalAlpha = pulse;
    context.shadowColor = indicatorColor;
    context.shadowBlur = 3 + pulse * 5;
    roundedRect(x, 337, 10, 4, 1, indicatorColor);
    context.restore();
  }
  line(408, 363, 398, 378, "#777e83", 3);
  line(552, 363, 562, 378, "#777e83", 3);
}

function drawConveyor(x, y, conveyorWidth, height, offset, direction) {
  roundedRect(x - 12, y - 5, conveyorWidth + 24, height + 12, 7, "#272c35", "#71747a", 2);
  roundedRect(x, y, conveyorWidth, height, 4, "#101722", "#58636e", 1);

  const beltGradient = context.createLinearGradient(0, y, 0, y + height);
  beltGradient.addColorStop(0, "#303541");
  beltGradient.addColorStop(0.5, "#1b222e");
  beltGradient.addColorStop(1, "#131a24");
  roundedRect(x + 4, y + 4, conveyorWidth - 8, height - 8, 3, beltGradient);

  context.save();
  context.beginPath();
  context.roundRect(x + 4, y + 4, conveyorWidth - 8, height - 8, 3);
  context.clip();
  const spacing = 34;
  const progress = ((offset % spacing) + spacing) % spacing;
  const scroll = progress;
  for (let stripeX = x - spacing + scroll; stripeX < x + conveyorWidth + spacing; stripeX += spacing) {
    const stripeDirection = direction > 0 ? 1 : -1;
    line(
      stripeX,
      y + 5,
      stripeX + stripeDirection * 13,
      y + height - 5,
      "rgba(164, 174, 181, 0.38)",
      2,
    );
    line(
      stripeX + stripeDirection * 17,
      y + 5,
      stripeX + stripeDirection * 30,
      y + height - 5,
      "rgba(91, 187, 176, 0.2)",
      1,
    );
  }
  context.restore();

  const rollerAngle = offset * 0.12;
  for (const rollerX of [x + 10, x + conveyorWidth - 10]) {
    context.save();
    context.translate(rollerX, y + height / 2);
    context.rotate(rollerAngle);
    context.beginPath();
    context.arc(0, 0, 5, 0, Math.PI * 2);
    context.fillStyle = "#8b9296";
    context.fill();
    line(-3, 0, 3, 0, "#343b45", 1);
    line(0, -3, 0, 3, "#343b45", 1);
    context.restore();
  }
  line(x + 12, y - 2, x + conveyorWidth - 12, y - 2, "rgba(176, 211, 197, 0.7)", 1);
}

function drawConveyorCargo(item, lane, time) {
  const baseY = lane.y + (lane.height - item.height) / 2;
  const centerX = item.x + item.width / 2;
  const y = baseY + Math.sin(time * 0.0035 + centerX * 0.018) * 0.8;
  const outline = item.hitFlash > 0 ? "#fff0c8" : "#ddbb85";

  context.save();
  context.beginPath();
  context.ellipse(centerX, y + item.height, item.width * 0.48, 2.5, 0, 0, Math.PI * 2);
  context.fillStyle = "rgba(0, 0, 0, 0.38)";
  context.fill();
  context.translate(centerX, y + item.height / 2);
  context.rotate(Math.sin(time * 0.002 + centerX * 0.015) * 0.025);
  context.translate(-centerX, -(y + item.height / 2));

  if (item.type === "crate") {
    roundedRect(item.x, y, item.width, item.height, 3, "#655541", outline, 1.2);
    roundedRect(item.x + 4, y + 3, item.width - 8, item.height - 6, 2, "#857051", "#ae9267", 1);
    line(item.x + 3, y + 5, item.x + item.width - 3, y + 5, "rgba(238, 210, 162, 0.8)", 1);
    line(centerX, y + 6, centerX, y + item.height - 4, "rgba(37, 39, 43, 0.65)", 1);
  } else {
    roundedRect(item.x, y + 1, item.width, item.height - 2, 6, "#29494c", item.hitFlash > 0 ? outline : "#9accc0", 1.2);
    roundedRect(item.x + 3, y + 4, item.width - 6, item.height - 8, 4, "#3e7472", "#79b7ab", 1);
    roundedRect(centerX - 2, y + 5, 4, item.height - 10, 2, "#e5bd7d");
    line(item.x + 5, y + 2, item.x + item.width - 5, y + 2, "rgba(221, 240, 218, 0.8)", 1);
  }
  context.restore();
}

function drawCargoWarning(item, lane, time) {
  if (item.warningLevel === 0) return;

  const centerX = item.x + item.width / 2;
  const centerY = lane.y - 11;
  const isCollision = item.warningLevel > 1;
  const pulse = 0.78 + Math.sin(time * 0.004) * 0.22;

  context.save();
  const ringPulse = (time / 850) % 1;
  context.globalAlpha = (1 - ringPulse) * 0.45;
  context.beginPath();
  context.arc(centerX, centerY, 8 + ringPulse * 8, 0, Math.PI * 2);
  context.strokeStyle = isCollision ? "#ff725e" : "#f2bd61";
  context.lineWidth = 1.5;
  context.stroke();
  context.globalAlpha = pulse;
  context.shadowColor = isCollision ? "#ff725e" : "#f2bd61";
  context.shadowBlur = (isCollision ? 11 : 7) * pulse;
  context.beginPath();
  context.moveTo(centerX, centerY - 8);
  context.lineTo(centerX - 7, centerY + 5);
  context.lineTo(centerX + 7, centerY + 5);
  context.closePath();
  context.fillStyle = isCollision ? "#ff725e" : "#f2bd61";
  context.fill();
  context.shadowBlur = 0;
  context.fillStyle = "#27221a";
  context.font = "bold 10px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("!", centerX, centerY + 1);
  context.restore();
}

function updateConveyorItems(delta) {
  for (const lane of getActiveConveyorLanes()) {
    const direction = getLaneDirection(lane);
    const speedScale = getLaneSpeed(lane) / 1.2;
    lane.beltOffset = (lane.beltOffset + direction * getLaneSpeed(lane) * delta * 35 / 1.2) % 34;
    for (const item of lane.items) {
      item.x += direction * getCargoSpeed(item) * speedScale * delta;
      item.collisionCooldown = Math.max(0, item.collisionCooldown - delta);
      item.hitFlash = Math.max(0, item.hitFlash - delta);
    }

    for (const item of lane.items) {
      const others = lane.items.filter((other) => other !== item);
      if (direction > 0 && item.x + item.width > lane.x + lane.width - 4) {
        const trailingItem = Math.min(...others.map((other) => other.x));
        item.x = trailingItem - item.width - lane.gap;
      } else if (direction < 0 && item.x < lane.x + 4) {
        const trailingItem = Math.max(...others.map((other) => other.x + other.width));
        item.x = trailingItem + lane.gap;
      }
    }
  }
}

function getCargoProgress(lane, item) {
  const progress = getLaneDirection(lane) > 0
    ? item.x - lane.x
    : lane.x + lane.width - item.x - item.width;
  return ((progress % lane.width) + lane.width) % lane.width;
}

function drawFloor() {
  const floor = context.createLinearGradient(0, 468, 0, 540);
  floor.addColorStop(0, "#292d36");
  floor.addColorStop(1, "#12151d");
  context.fillStyle = floor;
  context.fillRect(0, 468, sceneWidth, 72);
  line(0, 469, sceneWidth, 469, "#73757a", 2);

  for (let index = 0; index < 13; index += 1) {
    const x = index * 80 + 20;
    line(x, 472, x - 16, 540, "rgba(133, 139, 145, 0.19)", 1);
  }
  for (const x of [265, 695]) {
    line(x, 475, x, 525, "#a2a19b", 2);
    for (let y = 482; y < 520; y += 12) {
      line(x - 5, y, x + 5, y, "#777d83", 1);
    }
  }
}

function drawDrone() {
  context.save();
  context.translate(drone.x, drone.y);
  context.rotate(drone.angle);

  const glow = context.createRadialGradient(0, 0, 2, 0, 0, 38);
  glow.addColorStop(0, "rgba(123, 212, 202, 0.23)");
  glow.addColorStop(1, "rgba(123, 212, 202, 0)");
  context.fillStyle = glow;
  context.beginPath();
  context.arc(0, 0, 38, 0, Math.PI * 2);
  context.fill();

  context.beginPath();
  context.moveTo(20, 0);
  context.lineTo(9, -6);
  context.lineTo(2, -15);
  context.lineTo(-8, -15);
  context.lineTo(-17, -8);
  context.lineTo(-21, 0);
  context.lineTo(-17, 8);
  context.lineTo(-8, 15);
  context.lineTo(2, 15);
  context.lineTo(9, 6);
  context.closePath();
  context.fillStyle = "#9bb9b4";
  context.strokeStyle = "#e5d7bc";
  context.lineWidth = 1.5;
  context.fill();
  context.stroke();

  roundedRect(-9, -5, 18, 10, 4, "#283640", "#b3d4c8", 1);
  context.beginPath();
  context.arc(6, 0, 3, 0, Math.PI * 2);
  context.fillStyle = "#f4c27e";
  context.shadowColor = "#f4c27e";
  context.shadowBlur = 9;
  context.fill();
  context.shadowBlur = 0;
  line(-13, -7, -19, -13, "#82c9bf", 2);
  line(-13, 7, -19, 13, "#82c9bf", 2);
  context.restore();
}

function ensureAudioContext() {
  if (!window.AudioContext) return false;
  if (!audioContext) {
    audioContext = new window.AudioContext();
    masterGain = audioContext.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioContext.destination);
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch((error) => {
      console.error("Could not resume audio playback.", error);
    });
  }
  return true;
}

function playTone(frequency, duration = 0.12, waveform = "sine", volume = 0.04, delay = 0) {
  if (!soundEnabled || !ensureAudioContext()) return;

  const startTime = audioContext.currentTime + delay;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

function playUiTone(frequency = 520) {
  playTone(frequency, 0.09, "sine", 0.04);
}

function startBackgroundMusic() {
  if (!soundEnabled || !ensureAudioContext() || musicTimer !== null) return;

  musicGainNode = audioContext.createGain();
  musicGainNode.gain.value = 0.018;
  musicGainNode.connect(masterGain);

  for (const frequency of [110, 164.81, 220]) {
    const oscillator = audioContext.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    oscillator.connect(musicGainNode);
    oscillator.start();
    musicOscillators.push(oscillator);
  }

  const melody = [440, 523.25, 659.25, 587.33, 392, 523.25];
  musicTimer = window.setInterval(() => {
    if (!soundEnabled) return;
    playTone(melody[musicNoteIndex], 1.15, "sine", 0.014);
    musicNoteIndex = (musicNoteIndex + 1) % melody.length;
  }, 1850);
}

function stopBackgroundMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  for (const oscillator of musicOscillators) {
    oscillator.stop();
    oscillator.disconnect();
  }
  musicOscillators = [];
  if (musicGainNode) {
    musicGainNode.disconnect();
    musicGainNode = null;
  }
}

function startConveyorSound() {
  if (conveyorNoiseSource) return;

  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) {
    samples[index] = (Math.random() * 2 - 1) * 0.3;
  }

  conveyorNoiseSource = audioContext.createBufferSource();
  conveyorNoiseSource.buffer = buffer;
  conveyorNoiseSource.loop = true;
  conveyorNoiseFilter = audioContext.createBiquadFilter();
  conveyorNoiseFilter.type = "bandpass";
  conveyorNoiseFilter.Q.value = 0.7;
  conveyorNoiseGain = audioContext.createGain();
  conveyorNoiseGain.gain.value = 0;
  conveyorNoiseSource.connect(conveyorNoiseFilter);
  conveyorNoiseFilter.connect(conveyorNoiseGain);
  conveyorNoiseGain.connect(masterGain);
  conveyorNoiseSource.start();

  conveyorHumOscillator = audioContext.createOscillator();
  conveyorHumOscillator.type = "triangle";
  conveyorHumGain = audioContext.createGain();
  conveyorHumGain.gain.value = 0;
  conveyorHumOscillator.connect(conveyorHumGain);
  conveyorHumGain.connect(masterGain);
  conveyorHumOscillator.start();
}

function stopConveyorSound() {
  if (conveyorNoiseSource) {
    conveyorNoiseSource.stop();
    conveyorNoiseSource.disconnect();
    conveyorNoiseFilter.disconnect();
    conveyorNoiseGain.disconnect();
    conveyorNoiseSource = null;
    conveyorNoiseFilter = null;
    conveyorNoiseGain = null;
  }
  if (conveyorHumOscillator) {
    conveyorHumOscillator.stop();
    conveyorHumOscillator.disconnect();
    conveyorHumGain.disconnect();
    conveyorHumOscillator = null;
    conveyorHumGain = null;
  }
}

function syncConveyorSound() {
  if (!soundEnabled || gameState !== GAME_STATES.PLAYING) {
    stopConveyorSound();
    return;
  }
  if (!ensureAudioContext()) return;
  startConveyorSound();

  const lanes = getActiveConveyorLanes();
  const averageSpeed = lanes.reduce((total, lane) => total + getLaneSpeed(lane), 0) / lanes.length;
  const now = audioContext.currentTime;
  conveyorNoiseFilter.frequency.setTargetAtTime(190 + averageSpeed * 105, now, 0.18);
  conveyorNoiseGain.gain.setTargetAtTime(0.004 + Math.min(averageSpeed, 3) * 0.003, now, 0.18);
  conveyorHumOscillator.frequency.setTargetAtTime(52 + averageSpeed * 24, now, 0.18);
  conveyorHumGain.gain.setTargetAtTime(0.012, now, 0.18);
}

function playRheostatAdjustmentSound(value, channel) {
  const now = performance.now() / 1000;
  if (!soundEnabled || now - lastRheostatSoundTime < 0.075) return;
  lastRheostatSoundTime = now;
  playTone(310 + value * 2.8 + channel * 105, 0.055, "triangle", 0.024);
}

function playCollisionWarningSound(urgent) {
  const now = performance.now() / 1000;
  if (gameState !== GAME_STATES.PLAYING || !soundEnabled || now - lastWarningSoundTime < 0.16) return;
  lastWarningSoundTime = now;
  playTone(urgent ? 880 : 660, urgent ? 0.18 : 0.11, "square", urgent ? 0.035 : 0.022);
}

function playCollisionSound() {
  playTone(180, 0.2, "sawtooth", 0.055);
  playTone(115, 0.28, "triangle", 0.035, 0.06);
}

function playLevelResultSound(won) {
  const notes = won ? [523.25, 659.25, 783.99] : [392, 293.66, 196];
  notes.forEach((note, index) => {
    playTone(note, won ? 0.42 : 0.5, won ? "triangle" : "sawtooth", 0.05, index * 0.13);
  });
}

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute("aria-label", soundEnabled ? "Mute sound" : "Enable sound");
  soundState.textContent = soundEnabled ? "On" : "Off";
  gameSoundButton.setAttribute("aria-pressed", String(soundEnabled));
  gameSoundButton.setAttribute("aria-label", soundEnabled ? "Mute sound" : "Enable sound");
  gameSoundState.textContent = soundEnabled ? "On" : "Off";

  if (!soundEnabled) {
    stopBackgroundMusic();
    stopConveyorSound();
    if (masterGain) masterGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.025);
    return;
  }
  if (!ensureAudioContext()) {
    soundEnabled = false;
    setSoundEnabled(false);
    return;
  }

  masterGain.gain.setTargetAtTime(0.55, audioContext.currentTime, 0.03);
  startBackgroundMusic();
  syncConveyorSound();
  playUiTone(560);
}

function showMenuView(view, moveFocus = false) {
  const panels = {
    home: menuHome,
    instructions: instructionsPanel,
    levels: levelsPanel,
  };

  for (const [name, panel] of Object.entries(panels)) {
    panel.hidden = name !== view;
  }

  if (moveFocus) {
    if (view === "home") {
      playButton.focus();
    } else {
      panels[view].querySelector(".menu-panel__title").focus();
    }
  }
}

function transitionToState(nextState) {
  gameState = nextState;
  screen.dataset.gameState = nextState;

  const sessionActive =
    nextState === GAME_STATES.PLAYING || nextState === GAME_STATES.PAUSED;
  const terminal =
    nextState === GAME_STATES.LEVEL_COMPLETED || nextState === GAME_STATES.GAME_OVER;
  menuOverlay.hidden = nextState !== GAME_STATES.START;
  gameHud.hidden = !sessionActive;
  gameSoundButton.hidden = !sessionActive;
  pauseButton.hidden = nextState !== GAME_STATES.PLAYING;
  touchControls.hidden = nextState !== GAME_STATES.PLAYING;
  pauseOverlay.hidden = nextState !== GAME_STATES.PAUSED;
  levelResult.hidden = !terminal;
  rheostatControl.hidden = !sessionActive;
  secondaryRheostatControl.hidden = !sessionActive || selectedLevel !== "02";
  levelObjectives.hidden = !sessionActive || selectedLevel !== "01";
  if (nextState === GAME_STATES.START || terminal) tutorialPanel.hidden = true;

  const stateLabels = {
    [GAME_STATES.START]: "Eclipse Rheostat main menu",
    [GAME_STATES.PLAYING]: `Eclipse Rheostat gameplay, sector ${selectedLevel}`,
    [GAME_STATES.PAUSED]: "Eclipse Rheostat paused",
    [GAME_STATES.LEVEL_COMPLETED]: `Sector ${selectedLevel} completed`,
    [GAME_STATES.GAME_OVER]: `Game over, sector ${selectedLevel}`,
  };
  screen.setAttribute("aria-label", stateLabels[nextState]);

  if (nextState !== GAME_STATES.PLAYING) {
    keys.clear();
    stopConveyorSound();
  }
  if (nextState === GAME_STATES.START || terminal) stopBackgroundMusic();
  if (nextState === GAME_STATES.PLAYING && soundEnabled) {
    startBackgroundMusic();
    syncConveyorSound();
  }
}

function pauseGame() {
  if (gameState !== GAME_STATES.PLAYING) return;
  transitionToState(GAME_STATES.PAUSED);
  resumeButton.focus();
}

function resumeGame() {
  if (gameState !== GAME_STATES.PAUSED) return;
  transitionToState(GAME_STATES.PLAYING);
  screen.focus();
}

function returnToStart() {
  transitionToState(GAME_STATES.START);
  showMenuView("home", true);
}

function getActiveConveyorLanes() {
  if (selectedLevel === "01") return tutorialLanes;
  return selectedLevel === "02" ? levelTwoLanes : conveyorLanes;
}

function renderTutorialStep() {
  const step = tutorialSteps[tutorialStep];
  tutorialStepLabel.textContent = step.label;
  tutorialStepTitle.textContent = step.title;
  tutorialStepCopy.textContent = step.copy;
  tutorialNextButton.textContent =
    tutorialStep === tutorialSteps.length - 1 ? "Start run" : "Next tip";
}

function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateLevelOneObjectives() {
  const remaining = Math.max(0, Math.ceil(levelOneDuration - levelOneElapsed));
  objectiveScore.textContent = `${Math.min(score, levelOneScoreTarget)} / ${levelOneScoreTarget}`;
  objectiveScoreProgress.value = Math.min(score, levelOneScoreTarget);
  objectiveTime.textContent = formatClock(remaining);
  objectiveCollisions.textContent = `${collisionCount} / ${levelOneCollisionLimit}`;
}

function finishLevelOne(won) {
  if (gameState !== GAME_STATES.PLAYING || selectedLevel !== "01") return;

  levelResult.classList.toggle("level-result--success", won);
  levelResultEyebrow.textContent = won ? "TRAINING COMPLETE" : "MISSION FAILED";
  levelResultTitle.textContent = won ? "Level Completed" : "Game Over";
  levelResultCopy.textContent = won
    ? "Rheostat stable. You completed the tutorial objectives."
    : collisionCount >= levelOneCollisionLimit
      ? "Collision limit reached. Retry and use the amber warnings to keep cargo clear."
      : "Time expired before the score target was reached. Retry and keep moving.";
  levelResultStats.textContent =
    `Score ${score} / ${levelOneScoreTarget} · Collisions ${collisionCount} / ${levelOneCollisionLimit} · Time ${formatClock(Math.max(0, Math.ceil(levelOneDuration - levelOneElapsed)))}`;
  transitionToState(won ? GAME_STATES.LEVEL_COMPLETED : GAME_STATES.GAME_OVER);
  retryLevelButton.focus();
  playLevelResultSound(won);
}

function startGame() {
  eclipseElapsed = 0;
  elapsedSeconds = 0;
  levelOneElapsed = 0;
  score = 0;
  scoreDistance = 0;
  collisionCount = 0;
  collisionContacts.clear();
  cargoCollisionCooldowns.clear();
  hudUpdateElapsed = 0;
  for (const lane of [...conveyorLanes, ...levelTwoLanes]) {
    lane.beltOffset = 0;
    for (const item of lane.items) {
      item.x = initialCargoPositions.get(item.id);
      item.collisionCooldown = 0;
      item.hitFlash = 0;
      item.colliding = false;
      item.warningLevel = 0;
    }
  }
  alignment = 50;
  secondaryAlignment = 50;
  activeRheostat = 0;
  updateConveyorSpeed();
  updateRheostatReadout();
  drone.x = 480;
  drone.y = 344;
  drone.angle = 0;
  updateHud();
  keys.clear();
  tutorialPanel.hidden = selectedLevel !== "01";
  tutorialStep = 0;
  if (selectedLevel === "01") renderTutorialStep();
  updateLevelOneObjectives();
  transitionToState(GAME_STATES.PLAYING);
  screen.focus();
  playUiTone(660);
}

playButton.addEventListener("click", startGame);
document.querySelector("#instructions-button").addEventListener("click", () => {
  showMenuView("instructions", true);
  playUiTone(440);
});
document.querySelector("#levels-button").addEventListener("click", () => {
  showMenuView("levels", true);
  playUiTone(440);
});
document.querySelectorAll("[data-menu-back]").forEach((button) => {
  button.addEventListener("click", () => {
    showMenuView("home", true);
    playUiTone(390);
  });
});

wireRheostatControl(rheostatControl, 0);
wireRheostatControl(secondaryRheostatControl, 1);

soundButton.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled);
});
gameSoundButton.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled);
});

document.querySelectorAll("[data-level]").forEach((button) => {
  button.addEventListener("click", () => {
    selectedLevel = button.dataset.level;
    updateConveyorSpeed();
    document.querySelectorAll("[data-level]").forEach((option) => {
      const selected = option === button;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-pressed", String(selected));
      option.querySelector(".level-option__marker").textContent = selected ? "●" : "○";
    });
    launchLevelButton.textContent = `Launch sector ${selectedLevel}`;
    updateRheostatReadout();
    updateHud();
    playUiTone(480);
  });
});

launchLevelButton.addEventListener("click", startGame);
pauseButton.addEventListener("click", pauseGame);
resumeButton.addEventListener("click", resumeGame);
pauseRestartButton.addEventListener("click", startGame);
pauseMenuButton.addEventListener("click", returnToStart);
touchControls.querySelectorAll("[data-move]").forEach((button) => {
  const releaseMovement = (event) => {
    keys.delete(button.dataset.move);
    if (button.hasPointerCapture(event.pointerId)) {
      button.releasePointerCapture(event.pointerId);
    }
  };

  button.addEventListener("pointerdown", (event) => {
    if (gameState !== GAME_STATES.PLAYING) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    keys.add(button.dataset.move);
  });
  button.addEventListener("pointerup", releaseMovement);
  button.addEventListener("pointercancel", releaseMovement);
  button.addEventListener("lostpointercapture", releaseMovement);
});
tutorialNextButton.addEventListener("click", () => {
  if (tutorialStep === tutorialSteps.length - 1) {
    cargoCollisionCooldowns.clear();
    tutorialPanel.hidden = true;
    return;
  }
  tutorialStep += 1;
  renderTutorialStep();
});
tutorialSkipButton.addEventListener("click", () => {
  cargoCollisionCooldowns.clear();
  tutorialPanel.hidden = true;
});
retryLevelButton.addEventListener("click", () => {
  startGame();
});
resultMenuButton.addEventListener("click", () => {
  returnToStart();
});

function drawScene(time) {
  context.clearRect(0, 0, sceneWidth, sceneHeight);
  drawBackground(time);
  drawDome();
  drawBalcony(false);
  drawBalcony(true);
  if (selectedLevel === "02") drawLevelTwoBalconyStructures();
  drawSupportMachinery(time);
  const activeLanes = getActiveConveyorLanes();
  for (let index = 0; index < activeLanes.length; index += 1) {
    const lane = activeLanes[index];
    drawConveyor(
      lane.x,
      lane.y,
      lane.width,
      lane.height,
      lane.beltOffset + index * 17,
      getLaneDirection(lane),
    );
    for (const item of lane.items) {
      drawConveyorCargo(item, lane, time);
    }
  }
  drawFloor();
  drawSolarShadow(time);
  for (const lane of activeLanes) {
    for (const item of lane.items) drawCargoWarning(item, lane, time);
  }
  drawDrone();
}

function updateHud() {
  const totalSeconds = Math.floor(elapsedSeconds);
  const timerValue = selectedLevel === "01"
    ? Math.max(0, Math.ceil(levelOneDuration - levelOneElapsed))
    : totalSeconds;
  const shadow = getEclipseShadowState();
  const tide = getTideState();
  const powerValue = selectedLevel === "02"
    ? Math.round((getRheostatPower(alignment) + getRheostatPower(secondaryAlignment)) / 2)
    : getRheostatPower(alignment);
  const upperLaneSpeed = selectedLevel === "02"
    ? getLaneSpeed(levelTwoLanes[0])
    : conveyorSpeed;
  const lowerLaneSpeed = selectedLevel === "02"
    ? getLaneSpeed(levelTwoLanes[1])
    : conveyorSpeed;

  hudLevel.textContent = selectedLevel;
  hudScore.textContent = String(score).padStart(6, "0");
  hudTimer.textContent = formatClock(timerValue);
  hudTimer.setAttribute("datetime", `PT${timerValue}S`);
  hudSpeed.textContent = selectedLevel === "02"
    ? `${upperLaneSpeed.toFixed(1)}|${lowerLaneSpeed.toFixed(1)}m/s`
    : `${conveyorSpeed.toFixed(1)} m/s`;
  hudSpeed.title = selectedLevel === "02" ? "Upper / lower conveyor speeds" : "";
  hudSpeed.setAttribute(
    "aria-label",
    selectedLevel === "02"
      ? `Upper lane ${upperLaneSpeed.toFixed(1)} meters per second; lower lane ${lowerLaneSpeed.toFixed(1)} meters per second`
      : `${conveyorSpeed.toFixed(1)} meters per second`,
  );
  hudCollisions.textContent = String(collisionCount).padStart(2, "0");
  hudTide.textContent = tide.name;
  hudPower.textContent = `${powerValue}%`;
  hudPowerFill.style.width = `${powerValue}%`;
  hudPowerTrack.setAttribute("aria-valuenow", String(powerValue));
  if (selectedLevel === "01") updateLevelOneObjectives();
}

function getRheostatPower(value) {
  return Math.round((66 + value * 0.32) * getEclipseShadowState().efficiency);
}

function updateConveyorSpeed() {
  const levelBaseSpeed = 1.2 + (Number(selectedLevel) - 1) * 0.25;
  const shadowEfficiency = getEclipseShadowState().efficiency;
  const speedForAlignment = (value) =>
    levelBaseSpeed * (0.2 + (value / 100) * 1.6) * shadowEfficiency;
  conveyorSpeed = speedForAlignment(alignment);
  secondaryConveyorSpeed = selectedLevel === "02"
    ? speedForAlignment(secondaryAlignment)
    : conveyorSpeed;
}

function getLaneSpeed(lane) {
  const rheostatSpeed = selectedLevel === "02" && lane.controlIndex === 1
    ? secondaryConveyorSpeed
    : conveyorSpeed;
  if (selectedLevel !== "02") return rheostatSpeed;

  const lanePhase = lane.controlIndex === 1 ? Math.PI : 0;
  const cyclePhase = (elapsedSeconds / levelTwoFlowCycleDuration) * Math.PI * 2 + lanePhase;
  return rheostatSpeed * (1 + Math.sin(cyclePhase) * levelTwoFlowSwing);
}

function getCargoSpeed(item) {
  return item.speed * (selectedLevel === "02" ? levelTwoCargoSpeedFactor : 1);
}

function updateRheostatReadout() {
  const shadow = getEclipseShadowState();
  const primaryPower = getRheostatPower(alignment);
  const secondaryPower = getRheostatPower(secondaryAlignment);
  rheostatControlLabel.textContent = selectedLevel === "02"
    ? "UPPER LANE · RHEOSTAT A"
    : "LIGHT / SHADOW CONTROL";
  rheostatControl.setAttribute(
    "aria-label",
    selectedLevel === "02" ? "Upper conveyor rheostat control" : "Umbra-penumbra rheostat control",
  );
  rheostatAlignmentValue.textContent = `${alignment}%`;
  rheostatShadowZone.textContent = shadow.zone;
  rheostatSlider.value = String(alignment);
  rheostatSlider.setAttribute(
    "aria-valuetext",
    `${alignment}% ${alignment < 34 ? "umbra" : alignment > 66 ? "penumbra" : "transition"} alignment`,
  );
  const upperLaneSpeed = selectedLevel === "02"
    ? getLaneSpeed(levelTwoLanes[0])
    : conveyorSpeed;
  const lowerLaneSpeed = selectedLevel === "02"
    ? getLaneSpeed(levelTwoLanes[1])
    : conveyorSpeed;
  rheostatSpeed.textContent = `${upperLaneSpeed.toFixed(1)} m/s`;
  rheostatPower.textContent = `${primaryPower}%`;
  rheostatControl.querySelectorAll("[data-alignment-value]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.alignmentValue) === alignment));
  });
  secondaryRheostatAlignmentValue.textContent = `${secondaryAlignment}%`;
  secondaryRheostatSlider.value = String(secondaryAlignment);
  secondaryRheostatSlider.setAttribute(
    "aria-valuetext",
    `${secondaryAlignment}% ${secondaryAlignment < 34 ? "umbra" : secondaryAlignment > 66 ? "penumbra" : "transition"} alignment`,
  );
  secondaryRheostatShadowZone.textContent = shadow.zone;
  secondaryRheostatSpeed.textContent = `${lowerLaneSpeed.toFixed(1)} m/s`;
  secondaryRheostatPower.textContent = `${secondaryPower}%`;
  secondaryRheostatControl.querySelectorAll("[data-alignment-value]").forEach((button) => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.alignmentValue) === secondaryAlignment));
  });
}

function setRheostatAlignment(value, focusSlider = false, channel = activeRheostat) {
  const previousAlignment = channel === 1 ? secondaryAlignment : alignment;
  if (channel === 1) secondaryAlignment = Math.max(0, Math.min(100, Math.round(value)));
  else alignment = Math.max(0, Math.min(100, Math.round(value)));
  updateConveyorSpeed();
  updateRheostatReadout();
  updateHud();
  if ((channel === 1 ? secondaryAlignment : alignment) !== previousAlignment) {
    playRheostatAdjustmentSound(channel === 1 ? secondaryAlignment : alignment, channel);
  }
  syncConveyorSound();
  if (focusSlider) (channel === 1 ? secondaryRheostatSlider : rheostatSlider).focus();
}

function wireRheostatControl(control, channel) {
  const slider = control.querySelector('input[type="range"]');
  control.addEventListener("focusin", () => {
    activeRheostat = channel;
  });
  slider.addEventListener("input", () => {
    setRheostatAlignment(Number(slider.value), false, channel);
  });
  control.querySelectorAll("[data-alignment-step]").forEach((button) => {
    button.addEventListener("click", () => {
      const currentAlignment = channel === 1 ? secondaryAlignment : alignment;
      setRheostatAlignment(
        currentAlignment + Number(button.dataset.alignmentStep),
        true,
        channel,
      );
    });
  });
  control.querySelectorAll("[data-alignment-value]").forEach((button) => {
    button.addEventListener("click", () => {
      setRheostatAlignment(Number(button.dataset.alignmentValue), true, channel);
    });
  });
}

function registerCollision(side) {
  if (gameState !== GAME_STATES.PLAYING || (selectedLevel === "01" && !tutorialPanel.hidden)) return;
  if (collisionContacts.has(side)) return;

  collisionContacts.add(side);
  collisionCount += 1;
  updateHud();
  playCollisionSound();
}

function updateCargoObjectCollisions(delta) {
  for (const [pairId, cooldown] of cargoCollisionCooldowns) {
    const remaining = cooldown - delta;
    if (remaining <= 0) cargoCollisionCooldowns.delete(pairId);
    else cargoCollisionCooldowns.set(pairId, remaining);
  }

  for (const lane of getActiveConveyorLanes()) {
    const previousWarningLevels = new Map(lane.items.map((item) => [item.id, item.warningLevel]));
    for (const item of lane.items) item.warningLevel = 0;
    if (lane.items.length < 2) continue;

    const orderedItems = lane.items
      .slice()
      .sort((first, second) => getCargoProgress(lane, first) - getCargoProgress(lane, second));
    const speedScale = getLaneSpeed(lane) / 1.2;

    for (let index = 0; index < orderedItems.length; index += 1) {
      const follower = orderedItems[index];
      const leader = orderedItems[(index + 1) % orderedItems.length];
      const followerProgress = getCargoProgress(lane, follower);
      const leaderProgress = getCargoProgress(lane, leader);
      const gap = ((leaderProgress - followerProgress - follower.width) % lane.width + lane.width) % lane.width;
      const collisionPadding = Math.max(
        0,
        follower.collisionRadius + leader.collisionRadius - (follower.width + leader.width) / 2,
      );
      const colliding = gap <= collisionPadding;
      const closingSpeed = (getCargoSpeed(follower) - getCargoSpeed(leader)) * speedScale;
      const timeToCollision = closingSpeed > 0
        ? Math.max(0, gap - collisionPadding) / closingSpeed
        : Infinity;
      const warning = colliding || gap <= 72 || timeToCollision <= 4;
      const pairId = [follower.id, leader.id].sort().join(":");

      if (warning) {
        const warningLevel = colliding ? 2 : 1;
        follower.warningLevel = Math.max(follower.warningLevel, warningLevel);
        leader.warningLevel = Math.max(leader.warningLevel, warningLevel);
      }

      if (colliding) {
        follower.hitFlash = Math.max(follower.hitFlash, 0.24);
        leader.hitFlash = Math.max(leader.hitFlash, 0.24);

        if (!cargoCollisionCooldowns.has(pairId)) {
          cargoCollisionCooldowns.set(
            pairId,
            Math.max(follower.collisionCooldownDuration, leader.collisionCooldownDuration),
          );
        }

        const correction = collisionPadding + 8 - gap;
        follower.x -= getLaneDirection(lane) * correction;
      }
    }

    for (const item of lane.items) {
      if (item.warningLevel > (previousWarningLevels.get(item.id) || 0)) {
        playCollisionWarningSound(item.warningLevel > 1);
        break;
      }
    }
  }
}

function updateDroneCargoCollisions() {
  if (gameState !== GAME_STATES.PLAYING || (selectedLevel === "01" && !tutorialPanel.hidden)) return;

  for (const lane of getActiveConveyorLanes()) {
    for (const item of lane.items) {
      const contactId = `drone-cargo:${item.id}`;
      const deltaX = drone.x - (item.x + item.width / 2);
      const deltaY = drone.y - (lane.y + lane.height / 2);
      const contactDistance = drone.radius + item.collisionRadius;
      const colliding = deltaX * deltaX + deltaY * deltaY <= contactDistance * contactDistance;
      item.colliding = colliding;

      if (!colliding) {
        collisionContacts.delete(contactId);
        continue;
      }
      if (collisionContacts.has(contactId)) continue;
      if (item.collisionCooldown > 0) {
        collisionContacts.add(contactId);
        continue;
      }

      registerCollision(contactId);
      item.collisionCooldown = item.collisionCooldownDuration;
      item.hitFlash = Math.max(item.hitFlash, 0.24);

      const distance = Math.hypot(deltaX, deltaY);
      const normalX = distance > 0 ? deltaX / distance : 0;
      const normalY = distance > 0 ? deltaY / distance : -1;
      drone.x = Math.max(28, Math.min(sceneWidth - 28, drone.x + normalX * item.knockback));
      drone.y = Math.max(65, Math.min(sceneHeight - 32, drone.y + normalY * item.knockback));
    }
  }
}

function update(time) {
  const delta = Math.min((time - lastFrame) / 1000, 0.05);
  lastFrame = time;
  const worldFrozen =
    gameState === GAME_STATES.PAUSED ||
    gameState === GAME_STATES.LEVEL_COMPLETED ||
    gameState === GAME_STATES.GAME_OVER;
  if (!worldFrozen) {
    eclipseElapsed += delta;
    updateConveyorSpeed();
    updateConveyorItems(delta);
    updateCargoObjectCollisions(delta);
  }
  if (gameState === GAME_STATES.PLAYING) {
    elapsedSeconds += delta;
    if (selectedLevel === "01" && tutorialPanel.hidden) levelOneElapsed += delta;
  }

  if (gameState === GAME_STATES.PLAYING) {
    let dx = 0;
    let dy = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) dx -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) dx += 1;
    if (keys.has("ArrowUp") || keys.has("w")) dy -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) dy += 1;

    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);
      const moveX = (dx / length) * drone.speed * delta;
      const moveY = (dy / length) * drone.speed * delta;
      const nextX = drone.x + moveX;
      const nextY = drone.y + moveY;
      const previousX = drone.x;
      const previousY = drone.y;

      if (nextX < 28) {
        drone.x = 28;
        registerCollision("left");
      } else if (nextX > sceneWidth - 28) {
        drone.x = sceneWidth - 28;
        registerCollision("right");
      } else {
        drone.x = nextX;
      }

      if (nextY < 65) {
        drone.y = 65;
        registerCollision("top");
      } else if (nextY > sceneHeight - 32) {
        drone.y = sceneHeight - 32;
        registerCollision("bottom");
      } else {
        drone.y = nextY;
      }

      if (moveX > 0) collisionContacts.delete("left");
      if (moveX < 0) collisionContacts.delete("right");
      if (moveY > 0) collisionContacts.delete("top");
      if (moveY < 0) collisionContacts.delete("bottom");

      const distance = Math.hypot(drone.x - previousX, drone.y - previousY);
      if (selectedLevel !== "01" || tutorialPanel.hidden) {
        scoreDistance += distance;
        const earnedPoints = Math.floor(scoreDistance / 16);
        if (earnedPoints > 0) {
          score += earnedPoints;
          scoreDistance -= earnedPoints * 16;
          hudScore.textContent = String(score).padStart(6, "0");
          if (selectedLevel === "01") updateLevelOneObjectives();
        }
      }
      drone.angle = Math.atan2(dy, dx);
    }

    updateDroneCargoCollisions();

    if (selectedLevel === "01" && tutorialPanel.hidden) {
      if (collisionCount >= levelOneCollisionLimit) {
        finishLevelOne(false);
      } else if (levelOneElapsed >= levelOneDuration) {
        finishLevelOne(score >= levelOneScoreTarget);
      }
    }

    hudUpdateElapsed += delta;
    if (hudUpdateElapsed >= 0.1) {
      updateHud();
      updateRheostatReadout();
      syncConveyorSound();
      hudUpdateElapsed = 0;
    }
  }

  drawScene(time);
  window.requestAnimationFrame(update);
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (gameState === GAME_STATES.PLAYING) {
      pauseGame();
    } else if (gameState === GAME_STATES.PAUSED) {
      resumeGame();
    } else if (
      gameState === GAME_STATES.LEVEL_COMPLETED ||
      gameState === GAME_STATES.GAME_OVER
    ) {
      returnToStart();
    } else if (!instructionsPanel.hidden || !levelsPanel.hidden) {
      showMenuView("home", true);
    }
    keys.clear();
    return;
  }

  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const controlKey = event.key.toLowerCase();
  if (gameState === GAME_STATES.PLAYING && key === "p") {
    event.preventDefault();
    pauseGame();
    return;
  }
  if (gameState === GAME_STATES.PLAYING && key === "r") {
    event.preventDefault();
    activeRheostat = selectedLevel === "02" ? 1 - activeRheostat : 0;
    (activeRheostat === 1 ? secondaryRheostatSlider : rheostatSlider).focus();
    return;
  }

  const focusedRheostat = secondaryRheostatControl.contains(event.target)
    ? 1
    : rheostatControl.contains(event.target)
      ? 0
      : -1;
  if (gameState === GAME_STATES.PLAYING && focusedRheostat !== -1) {
    const focusedAlignment = focusedRheostat === 1 ? secondaryAlignment : alignment;
    let adjustment = null;
    if (controlKey === "arrowleft" || controlKey === "arrowdown") adjustment = -1;
    else if (controlKey === "arrowright" || controlKey === "arrowup") adjustment = 1;
    else if (controlKey === "pagedown" || key === "-" || key === "_") adjustment = -5;
    else if (controlKey === "pageup" || key === "+" || key === "=") adjustment = 5;
    else if (controlKey === "home") adjustment = -focusedAlignment;
    else if (controlKey === "end") adjustment = 100 - focusedAlignment;

    if (adjustment !== null) {
      event.preventDefault();
      setRheostatAlignment(focusedAlignment + adjustment, false, focusedRheostat);
    }
    return;
  }

  if (gameState === GAME_STATES.PLAYING && ["-", "_", "[", "+", "=", "]"].includes(key)) {
    event.preventDefault();
    const adjustment = ["-", "_", "["].includes(key) ? -5 : 5;
    const currentAlignment = activeRheostat === 1 ? secondaryAlignment : alignment;
    setRheostatAlignment(currentAlignment + adjustment, false, activeRheostat);
    return;
  }

  if (
    gameState === GAME_STATES.PLAYING &&
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)
  ) {
    event.preventDefault();
  }
  if (gameState === GAME_STATES.PLAYING) keys.add(key);
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys.delete(key);
});

window.addEventListener("blur", () => keys.clear());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    keys.clear();
    pauseGame();
  }
});
window.addEventListener("resize", resizeCanvas);

createStars();
resizeCanvas();
window.requestAnimationFrame(update);
