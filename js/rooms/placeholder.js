// ============================================
// placeholder.js — "Under construction" rooms
// Used until a room's real layout lands (see plan.md "Phased Build Plan").
// ============================================

import { T } from "../engine/world.js";

const W = T.WALL,
  F = T.FLOOR,
  D = T.DOOR,
  H = T.HOLO;

// 14 cols × 10 rows: one hologram, one door back to the lobby.
export function placeholderRoom({ id, name, accentColor, holoType, blurb, phase }) {
  return {
    name,
    accentColor,
    spawnCol: 7,
    spawnRow: 7,

    map: [
      [W, W, W, W, W, W, W, W, W, W, W, W, W, W],
      [W, F, F, F, F, F, F, F, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, F, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, H, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, F, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, F, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, F, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, F, F, F, F, F, F, W],
      [W, F, F, F, F, F, F, D, F, F, F, F, F, W],
      [W, W, W, W, W, W, W, W, W, W, W, W, W, W],
    ],

    meta: {
      "7,8": { type: "door", dest: "lobby", color: "#5ab4ff", label: "LOBBY" },
      "7,3": { type: "hologram", id: `${id}-soon`, holoType, color: accentColor, label: "Coming soon" },
    },

    holograms: [
      {
        id: `${id}-soon`,
        tileCol: 7,
        tileRow: 3,
        type: holoType,
        color: accentColor,
        label: "Coming soon",
        items: [
          {
            roomLabel: name,
            title: "Under construction",
            subtitle: phase,
            body: `<p>${blurb}</p><p style="opacity:0.6;font-size:13px">Head back through the door to the lobby.</p>`,
          },
        ],
      },
    ],
  };
}
