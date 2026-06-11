// ============================================
// lobby.js — The Lobby (hub room)
// ============================================

import { T } from "../engine/world.js";

const W = T.WALL,
  F = T.FLOOR,
  D = T.DOOR,
  H = T.HOLO,
  K = T.DESK;

// 22 cols × 16 rows
export const lobbyDef = {
  name: "THE LOBBY",
  accentColor: "#5ab4ff",
  spawnCol: 11,
  spawnRow: 11,

  map: [
    [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, K, K, F, F, F, F, F, H, F, F, F, F, F, F, K, K, F, F, W], // desks + central hologram
    [W, F, F, K, F, F, F, F, F, F, F, F, F, F, F, F, F, F, K, F, F, W],
    [W, F, F, F, F, F, D, F, F, F, F, F, F, F, F, D, F, F, F, F, F, W], // doors: interview, lab
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, H, F, F, F, F, F, F, F, F, F, F, W], // secondary hologram
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, D, F, F, F, F, F, F, F, F, F, D, F, F, F, F, F, W], // doors: kitchen, gym
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, D, F, F, F, F, F, F, F, F, F, F, F, F, W], // door: lounge
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
  ],

  meta: {
    // Door destinations
    "6,5": { type: "door", dest: "interview", color: "#7fff6a", label: "INTERVIEW" },
    "15,5": { type: "door", dest: "lab", color: "#4fa8ff", label: "LAB" },
    "5,10": { type: "door", dest: "kitchen", color: "#ffb347", label: "KITCHEN" },
    "15,10": { type: "door", dest: "gym", color: "#ff6b6b", label: "GYM" },
    "8,13": { type: "door", dest: "lounge", color: "#b8a4ff", label: "LOUNGE" },

    // Holograms
    "10,3": {
      type: "hologram",
      id: "lobby-dir",
      holoType: "building",
      color: "#5ab4ff",
      label: "Directory",
    },
    "10,7": {
      type: "hologram",
      id: "lobby-about",
      holoType: "badge",
      color: "#5ab4ff",
      label: "About",
    },
  },

  holograms: [
    {
      id: "lobby-dir",
      tileCol: 10,
      tileRow: 3,
      type: "building",
      color: "#5ab4ff",
      label: "Directory",
      items: [
        {
          roomLabel: "THE LOBBY",
          title: "The Building",
          subtitle: "Navigate to any room using the doors around you",
          body: `
          <p>Welcome. This building is a reflection of Sahith Bodla — built, not described.</p>
          <p>Use <strong>WASD</strong> to walk. Approach any glowing door to enter a room.
          Approach floating holograms and press <strong>E</strong> to interact.</p>
          <p style="margin-top:12px;opacity:0.6;font-size:13px">Press <strong>P</strong> at any time to learn more about Sahith.</p>
        `,
          tags: ["Interview Room", "Computer Lab", "The Kitchen", "The Gym", "The Lounge"],
        },
      ],
    },
    {
      id: "lobby-about",
      tileCol: 10,
      tileRow: 7,
      type: "badge",
      color: "#5ab4ff",
      label: "About",
      items: [
        {
          roomLabel: "THE LOBBY",
          title: "Sahith Bodla",
          subtitle: "SWE · ML Systems · Amazon · Seattle",
          body: `
          <p>I studied CS at UIUC because I wanted to build models that actually move things,
          not just recommend them. I now build ML-based demand forecasting at Amazon, where a bad
          prediction has real downstream consequences.</p>
          <p>Outside of work, I'm either debugging a training pipeline or figuring out how to get
          more protein into something I actually want to eat.</p>
        `,
          links: [
            { label: "GitHub", url: "https://github.com/bodlasahith" },
            { label: "LinkedIn", url: "https://www.linkedin.com/in/sahith-bodla-a9791120b/" },
            { label: "Email", url: "mailto:bodlasahith@gmail.com" },
          ],
          tags: ["UIUC CS+MCS", "Amazon", "ML Infrastructure", "Seattle"],
        },
      ],
    },
  ],
};
