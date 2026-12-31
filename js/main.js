// ============================================
// main.js — Game loop & orchestration
// ============================================

import { World, T, TILE_SIZE } from "./engine/world.js";
import { Sprite } from "./engine/sprite.js";
import { HologramSystem } from "./engine/hologram.js";
import { PanelSystem, AboutPanel } from "./engine/panel.js";
import { QuickView } from "./engine/quickview.js";

import { lobbyDef } from "./rooms/lobby.js";
import { interviewDef } from "./rooms/interview.js";
import { labRooms } from "./rooms/lab.js";
import { kitchenDef } from "./rooms/kitchen.js";
import { gymDef } from "./rooms/gym.js";
import { loungeDef } from "./rooms/lounge.js";

// ============= ROOM REGISTRY =============
const ROOMS = {
  lobby: lobbyDef,
  interview: interviewDef,
  ...labRooms, // lab, lab-2, lab-3, lab-b1
  kitchen: kitchenDef,
  gym: gymDef,
  lounge: loungeDef,
};

// ============= INIT =============
const worldCanvas = document.getElementById("world-canvas");
const hologramCanvas = document.getElementById("hologram-canvas");
const minimapCanvas = document.getElementById("minimap-canvas");

const world = new World(worldCanvas);
const holoSys = new HologramSystem(hologramCanvas);
const panel = new PanelSystem();
const about = new AboutPanel();
// Reading order for the quick view: the lobby, then the doors left to right, Lab floors top to bottom.
const QUICK_ORDER = ["lobby", "interview", "lab-3", "lab-2", "lab", "lab-b1", "kitchen", "gym", "lounge"];
const quick = new QuickView(panel, ROOMS, QUICK_ORDER);
const sprite = new Sprite(world);

const hudRoomName = document.getElementById("hud-room-name");
const hudControls = document.getElementById("hud-controls");
const interactPrompt = document.getElementById("interact-prompt");
const interactLabel = document.getElementById("interact-label");
const roomFlash = document.getElementById("room-flash");

let currentRoomId = "lobby";
let nearHologram = null;
let lastTime = 0;
let controlsHideTimer = null;
let transitioning = false;

// ============= LOADING =============
async function init() {
  resize();
  window.addEventListener("resize", resize);

  await simulateLoad();
  loadRoom("lobby");
  requestAnimationFrame(gameLoop);

  setupMobile();
  setupControlsHide();

  // Shareable link straight to the list: …/#quick
  if (location.hash === "#quick") quick.open();
  window.addEventListener("hashchange", () => {
    if (location.hash === "#quick") quick.open();
  });
}

function simulateLoad() {
  return new Promise((resolve) => {
    const bar = document.getElementById("loading-bar");
    const label = document.getElementById("loading-label");
    const steps = [
      [20, "Loading tile engine…"],
      [45, "Initializing holograms…"],
      [70, "Building lobby…"],
      [90, "Calibrating scanlines…"],
      [100, "Welcome to The Building."],
    ];
    let i = 0;
    function next() {
      if (i >= steps.length) {
        setTimeout(() => {
          document.getElementById("loading-screen").classList.add("fade-out");
          setTimeout(resolve, 650);
        }, 300);
        return;
      }
      const [pct, msg] = steps[i++];
      bar.style.width = pct + "%";
      label.textContent = msg;
      setTimeout(next, 320);
    }
    next();
  });
}

// ============= RESIZE =============
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  world.resize(w, h);
  holoSys.resize(w, h);
}

// ============= ROOM LOADING =============
// spawn: optional { col, row } (stairs land you beside the staircase); defaults to the room's spawn.
function loadRoom(id, spawn) {
  const def = ROOMS[id];
  if (!def) {
    console.error("Unknown room:", id);
    return;
  }

  currentRoomId = id;
  world.load(def);

  // Place sprite at spawn
  sprite.setPosition(spawn ? spawn.col : def.spawnCol, spawn ? spawn.row : def.spawnRow);
  sprite.releaseAll();

  // Load holograms
  holoSys.clear();
  holoSys.setLightColor(def.accentColor);
  def.holograms.forEach((h) => holoSys.add(h));

  // HUD
  hudRoomName.textContent = def.name;
  hudRoomName.classList.add("visible");
  hudRoomName.style.color = def.accentColor;

  // Room flash out
  roomFlash.classList.remove("flash-in");
  roomFlash.classList.add("flash-out");
}

function transitionToRoom(destId, spawn) {
  // The sprite stays on the door tile during the fade, so without this guard
  // every frame of the fade queued another load.
  if (panel.isOpen || transitioning) return;
  transitioning = true;

  // Flash to black
  roomFlash.classList.remove("flash-out");
  roomFlash.classList.add("flash-in");

  setTimeout(() => {
    loadRoom(destId, spawn);
    transitioning = false;

    // Flash away
    setTimeout(() => {
      roomFlash.classList.remove("flash-in");
      roomFlash.classList.add("flash-out");

      // Show room name banner
      showRoomBanner(ROOMS[destId].name, ROOMS[destId].accentColor);
    }, 80);
  }, 300);
}

function showRoomBanner(name, color) {
  const flash = document.getElementById("room-flash");
  // We'll repurpose roomFlash text for a brief text overlay
  const banner = document.createElement("div");
  banner.style.cssText = `
    position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
    z-index:55;font-family:'Syne',sans-serif;font-size:clamp(24px,4vw,40px);
    font-weight:800;letter-spacing:.15em;color:${color};
    text-shadow:0 0 40px ${color}80;
    opacity:0;transition:opacity .4s ease;pointer-events:none;
  `;
  banner.textContent = name;
  document.body.appendChild(banner);
  requestAnimationFrame(() => {
    banner.style.opacity = 1;
  });
  setTimeout(() => {
    banner.style.opacity = 0;
    setTimeout(() => banner.remove(), 400);
  }, 1200);
}

// ============= GAME LOOP =============
function gameLoop(timestamp) {
  requestAnimationFrame(gameLoop);
  const delta = Math.min((timestamp - lastTime) / 1000, 0.05);
  lastTime = timestamp;

  if (panel.isOpen || about.isOpen || quick.isOpen) {
    // Still render world, just don't move sprite
    renderWorld();
    holoSys.update(delta, world.camX, world.camY, world.viewW, world.viewH);
    return;
  }

  // Update sprite
  sprite.update(delta * 1000);

  // Check door tiles
  checkDoors();

  // Proximity to holograms
  checkProximity();

  // Camera
  const center = sprite.getWorldCenter();
  world.updateCamera(center.x, center.y);

  // Render
  renderWorld();
  holoSys.update(delta, world.camX, world.camY, world.viewW, world.viewH);
}

function renderWorld() {
  const ctx = worldCanvas.getContext("2d");

  // Render tiles
  world.render();

  // Draw hologram base glow rings on tile layer
  const def = ROOMS[currentRoomId];
  if (def) {
    def.holograms.forEach((h) => {
      const wx = h.tileCol * TILE_SIZE;
      const wy = h.tileRow * TILE_SIZE;
      world.drawHologramBase(wx, wy, h.color);
    });
  }

  // Draw sprite on top
  sprite.render(ctx, world.camX, world.camY);

  // Minimap
  renderMinimap();
}

function renderMinimap() {
  const mctx = minimapCanvas.getContext("2d");
  const mw = minimapCanvas.width;
  const mh = minimapCanvas.height;
  mctx.clearRect(0, 0, mw, mh);

  // Background
  mctx.fillStyle = "rgba(6,13,8,0.85)";
  mctx.fillRect(0, 0, mw, mh);

  const def = ROOMS[currentRoomId];
  if (!def) return;

  const tileW = mw / world.cols;
  const tileH = mh / world.rows;

  // Draw tiles
  for (let r = 0; r < world.rows; r++) {
    for (let c = 0; c < world.cols; c++) {
      const t = world.tileAt(c, r);
      let color;
      if (t === T.WALL) color = "#0a1a0e";
      else if (t === T.DOOR || t === T.STAIRS) color = def.accentColor + "90";
      else if (t === T.HOLO) color = def.accentColor + "40";
      else color = "#121e14";
      mctx.fillStyle = color;
      mctx.fillRect(c * tileW, r * tileH, tileW - 0.5, tileH - 0.5);
    }
  }

  // Sprite dot
  const sc = sprite.getTile();
  mctx.fillStyle = "#ffffff";
  mctx.beginPath();
  mctx.arc((sc.col + 0.5) * tileW, (sc.row + 0.5) * tileH, 2.5, 0, Math.PI * 2);
  mctx.fill();

  // Border
  mctx.strokeStyle = "#1a3020";
  mctx.lineWidth = 0.5;
  mctx.strokeRect(0.25, 0.25, mw - 0.5, mh - 0.5);
}

// ============= DOOR & HOLOGRAM LOGIC =============
function checkDoors() {
  const { col, row } = sprite.getTile();
  const tileType = world.tileAt(col, row);

  if (tileType === T.DOOR || tileType === T.STAIRS) {
    const meta = world.metaAt(col, row);
    if (meta && meta.dest) {
      transitionToRoom(meta.dest, meta.spawn);
    }
  }
}

function checkProximity() {
  const { col, row } = sprite.getTile();
  const nearest = holoSys.getNearestHologram(col, row);

  nearHologram = nearest;

  if (nearest) {
    interactLabel.textContent = `Open ${nearest.def.label}`;
    interactPrompt.classList.add("visible");
  } else {
    interactPrompt.classList.remove("visible");
  }
}

// E key interaction
window.addEventListener("keydown", (e) => {
  if ((e.key === "e" || e.key === "E") && !panel.isOpen && !about.isOpen && !quick.isOpen) {
    if (nearHologram) {
      e.preventDefault();
      openHologram(nearHologram);
    }
  }
});

function openHologram(h) {
  panel.open(h.def.items, 0, currentRoomId);
}

// ============= MOBILE =============
function setupMobile() {
  // Create D-pad
  const dpad = document.createElement("div");
  dpad.id = "dpad";
  dpad.innerHTML = `
    <div id="dpad-grid">
      <div></div>
      <button class="dpad-btn" data-key="w">▲</button>
      <div></div>
      <button class="dpad-btn" data-key="a">◀</button>
      <div class="dpad-center">·</div>
      <button class="dpad-btn" data-key="d">▶</button>
      <div></div>
      <button class="dpad-btn" data-key="s">▼</button>
      <div></div>
    </div>
  `;
  document.body.appendChild(dpad);

  const interactBtn = document.createElement("button");
  interactBtn.id = "interact-btn";
  interactBtn.textContent = "E";
  document.body.appendChild(interactBtn);

  // D-pad events
  dpad.querySelectorAll(".dpad-btn").forEach((btn) => {
    const key = btn.dataset.key;
    btn.addEventListener(
      "touchstart",
      (e) => {
        e.preventDefault();
        sprite.pressKey(key);
      },
      { passive: false },
    );
    btn.addEventListener(
      "touchend",
      (e) => {
        e.preventDefault();
        sprite.releaseKey(key);
      },
      { passive: false },
    );
    btn.addEventListener("mousedown", () => sprite.pressKey(key));
    btn.addEventListener("mouseup", () => sprite.releaseKey(key));
    btn.addEventListener("mouseleave", () => sprite.releaseKey(key));
  });

  interactBtn.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      if (nearHologram && !panel.isOpen && !quick.isOpen) openHologram(nearHologram);
    },
    { passive: false },
  );
  interactBtn.addEventListener("click", () => {
    if (nearHologram && !panel.isOpen && !quick.isOpen) openHologram(nearHologram);
  });
}

// ============= CONTROLS HINT =============
function setupControlsHide() {
  const hideControls = () => {
    clearTimeout(controlsHideTimer);
    hudControls.classList.remove("hidden");
    controlsHideTimer = setTimeout(() => {
      hudControls.classList.add("hidden");
    }, 5000);
  };

  window.addEventListener("keydown", hideControls);
  window.addEventListener("mousemove", hideControls);
  hideControls();
}

// ============= START =============
init();
