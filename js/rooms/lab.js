// ============================================
// lab.js — The Computer Lab (multi-floor)
// Each floor is its own room grid; staircase tiles move between them
// (plan.md "Multi-floor mechanic"). Project content lives in data/projects.js.
// ============================================

import { T } from "../engine/world.js";
import { PROJECTS } from "../data/projects.js";

const W = T.WALL,
  F = T.FLOOR,
  D = T.DOOR,
  H = T.HOLO,
  K = T.DESK,
  S = T.STAIRS;

const ACCENT = "#4fa8ff";

// Top to bottom, as the floor directory lists them.
export const FLOORS = [
  { key: "web", roomId: "lab-3", short: "F3", name: "Floor 3", topic: "Web & Full-stack" },
  { key: "systems", roomId: "lab-2", short: "F2", name: "Floor 2", topic: "Systems & Infrastructure" },
  { key: "ml", roomId: "lab", short: "G", name: "Ground Floor", topic: "ML / AI" },
  { key: "hw", roomId: "lab-b1", short: "B1", name: "Basement", topic: "Hardware & Embedded" },
];

// Fixed tile positions shared by every floor (20 cols × 13 rows).
const COLS = 20;
const ROWS = 13;
const MONITOR_COLS = [3, 7, 11, 15]; // hologram tile; its desk sits one col to the left
const MONITOR_ROW = 2;
const STAIRS_UP = { col: 18, row: 10 };
const STAIRS_DOWN = { col: 1, row: 10 };
const DIRECTORY = { col: 15, row: 8 };
const LOBBY_DOOR = { col: 10, row: 11 };

function floorDirectoryBody(currentKey) {
  return FLOORS.map((f) => {
    const projects = Object.values(PROJECTS)
      .filter((p) => p.floor === f.key)
      .map((p) => p.items[0].title)
      .join(" · ");
    const here = f.key === currentKey;
    const head = `<strong${here ? ' style="color:var(--room-lab)"' : ""}>${f.name} (${f.short})</strong> — ${f.topic}${
      here ? " (you are here)" : ""
    }`;
    return `<p style="margin-top:8px${here ? "" : ";opacity:0.7"}">${head}<br><span style="font-size:13px">${
      projects || "Empty for now"
    }</span></p>`;
  }).join("\n");
}

function buildFloor(index) {
  const floor = FLOORS[index];
  const above = FLOORS[index - 1];
  const below = FLOORS[index + 1];
  const isGround = floor.roomId === "lab";

  const map = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => (r === 0 || r === ROWS - 1 || c === 0 || c === COLS - 1 ? W : F))
  );
  const meta = {};
  const holograms = [];

  const ids = Object.keys(PROJECTS).filter((id) => PROJECTS[id].floor === floor.key);
  if (ids.length > MONITOR_COLS.length) {
    throw new Error(`Lab ${floor.name}: ${ids.length} projects, only ${MONITOR_COLS.length} workstations`);
  }
  ids.forEach((id, i) => {
    const p = PROJECTS[id];
    const col = MONITOR_COLS[i];
    map[MONITOR_ROW][col - 1] = K;
    map[MONITOR_ROW + 1][col - 1] = K;
    map[MONITOR_ROW][col] = H;
    meta[`${col},${MONITOR_ROW}`] = { type: "hologram", id, holoType: "monitor", color: p.color, label: p.label };
    holograms.push({ id, label: p.label, tileCol: col, tileRow: MONITOR_ROW, type: "monitor", color: p.color, items: p.items });
  });

  // Floor directory hologram next to the stairs, on every floor.
  map[DIRECTORY.row][DIRECTORY.col] = H;
  meta[`${DIRECTORY.col},${DIRECTORY.row}`] = {
    type: "hologram",
    id: "lab-directory",
    holoType: "building",
    color: ACCENT,
    label: "Floor Directory",
  };
  holograms.push({
    id: "lab-directory",
    label: "Floor Directory",
    tileCol: DIRECTORY.col,
    tileRow: DIRECTORY.row,
    type: "building",
    color: ACCENT,
    items: [
      {
        roomLabel: `COMPUTER LAB · ${floor.name.toUpperCase()}`,
        title: "Floor Directory",
        subtitle: "Stairs: ▲ up on the right, ▼ down on the left",
        body: floorDirectoryBody(floor.key),
        tags: FLOORS.map((f) => f.topic),
      },
    ],
  });

  // Stairs land you one tile beside the matching staircase on the other floor,
  // so arriving doesn't immediately send you back.
  if (above) {
    map[STAIRS_UP.row][STAIRS_UP.col] = S;
    meta[`${STAIRS_UP.col},${STAIRS_UP.row}`] = {
      type: "stairs",
      dir: "up",
      dest: above.roomId,
      spawn: { col: STAIRS_DOWN.col + 1, row: STAIRS_DOWN.row },
      color: ACCENT,
      label: above.short, // full names don't fit on one tile
    };
  }
  if (below) {
    map[STAIRS_DOWN.row][STAIRS_DOWN.col] = S;
    meta[`${STAIRS_DOWN.col},${STAIRS_DOWN.row}`] = {
      type: "stairs",
      dir: "down",
      dest: below.roomId,
      spawn: { col: STAIRS_UP.col - 1, row: STAIRS_UP.row },
      color: ACCENT,
      label: below.short,
    };
  }

  if (isGround) {
    map[LOBBY_DOOR.row][LOBBY_DOOR.col] = D;
    meta[`${LOBBY_DOOR.col},${LOBBY_DOOR.row}`] = { type: "door", dest: "lobby", color: "#5ab4ff", label: "LOBBY" };
  }

  return {
    name: isGround ? "COMPUTER LAB" : `LAB · ${floor.name.toUpperCase()}`, // short enough for the banner
    accentColor: ACCENT,
    spawnCol: LOBBY_DOOR.col,
    spawnRow: LOBBY_DOOR.row - 1,
    map,
    meta,
    holograms,
  };
}

// roomId → room definition, for main.js's room registry.
export const labRooms = Object.fromEntries(FLOORS.map((f, i) => [f.roomId, buildFloor(i)]));
export const labDef = labRooms.lab;
