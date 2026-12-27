// ============================================
// world.js — Tile grid, collision, camera
// ============================================

export const TILE_SIZE = 48; // px per tile
export const SPRITE_W = 32;
export const SPRITE_H = 48;

// Tile type codes
export const T = {
  FLOOR: 0,
  WALL: 1,
  DOOR: 2, // triggers room transition on overlap
  HOLO: 3, // hologram anchor tile (walkable, but has an object above it)
  DECO: 4, // decorative (walkable, drawn on top of floor)
  DESK: 5, // desk / furniture (blocks movement)
  NPC: 6,
  STAIRS: 7, // staircase between floors (walkable, triggers a floor change)
};

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.map = []; // 2D array of tile codes
    this.meta = {}; // extra per-tile metadata keyed "x,y"
    this.rows = 0;
    this.cols = 0;

    // Camera offset (top-left world pixel visible)
    this.camX = 0;
    this.camY = 0;

    // Color palette (matches CSS vars)
    this.colors = {
      floor_dark: "#0c1510",
      floor_light: "#101a14",
      wall: "#060d08",
      wall_top: "#1a3020",
      desk: "#0e1c12",
      desk_top: "#162a1a",
      door_glow: null, // set per room
    };

    // Tile draw methods
    this._tileDraw = {
      [T.FLOOR]: (x, y, col, row) => this._drawFloor(x, y, col, row),
      [T.WALL]: (x, y, col, row) => this._drawWall(x, y, col, row),
      [T.DOOR]: (x, y, col, row) => this._drawDoor(x, y, col, row),
      [T.HOLO]: (x, y, col, row) => this._drawFloor(x, y, col, row), // floor under hologram
      [T.DECO]: (x, y, col, row) => this._drawFloor(x, y, col, row),
      [T.DESK]: (x, y, col, row) => this._drawDesk(x, y, col, row),
      [T.NPC]: (x, y, col, row) => this._drawFloor(x, y, col, row),
      [T.STAIRS]: (x, y, col, row) => this._drawStairs(x, y, col, row),
    };
  }

  // Load a room definition
  load(roomDef) {
    this.map = roomDef.map;
    this.meta = roomDef.meta || {};
    this.rows = this.map.length;
    this.cols = this.map[0].length;
    this.colors.door_glow = roomDef.accentColor || "#7fff6a";
  }

  // Resize canvas to fill container
  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.viewW = w;
    this.viewH = h;
  }

  // Update camera to center on sprite position (world px)
  updateCamera(spriteWorldX, spriteWorldY) {
    this.camX = spriteWorldX - this.viewW / 2 + SPRITE_W / 2;
    this.camY = spriteWorldY - this.viewH / 2 + SPRITE_H / 2;

    // Clamp to world bounds
    const worldW = this.cols * TILE_SIZE;
    const worldH = this.rows * TILE_SIZE;
    this.camX = Math.max(0, Math.min(this.camX, worldW - this.viewW));
    this.camY = Math.max(0, Math.min(this.camY, worldH - this.viewH));
  }

  // Convert world px to tile coords
  worldToTile(wx, wy) {
    return {
      col: Math.floor(wx / TILE_SIZE),
      row: Math.floor(wy / TILE_SIZE),
    };
  }

  // Convert tile coords to world px (top-left of tile)
  tileToWorld(col, row) {
    return { x: col * TILE_SIZE, y: row * TILE_SIZE };
  }

  // Check if a tile coord is walkable
  isWalkable(col, row) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return false;
    const t = this.map[row][col];
    return t === T.FLOOR || t === T.DOOR || t === T.HOLO || t === T.DECO || t === T.NPC || t === T.STAIRS;
  }

  // Get tile type at col,row
  tileAt(col, row) {
    if (row < 0 || row >= this.rows || col < 0 || col >= this.cols) return T.WALL;
    return this.map[row][col];
  }

  // Get meta at "col,row"
  metaAt(col, row) {
    return this.meta[`${col},${row}`] || null;
  }

  // Main render — draws all visible tiles
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Visible tile range
    const startCol = Math.max(0, Math.floor(this.camX / TILE_SIZE));
    const startRow = Math.max(0, Math.floor(this.camY / TILE_SIZE));
    const endCol = Math.min(this.cols, Math.ceil((this.camX + this.viewW) / TILE_SIZE) + 1);
    const endRow = Math.min(this.rows, Math.ceil((this.camY + this.viewH) / TILE_SIZE) + 1);

    for (let row = startRow; row < endRow; row++) {
      for (let col = startCol; col < endCol; col++) {
        const worldX = col * TILE_SIZE - this.camX;
        const worldY = row * TILE_SIZE - this.camY;
        const type = this.tileAt(col, row);

        if (this._tileDraw[type]) {
          this._tileDraw[type](worldX, worldY, col, row);
        }
      }
    }
  }

  // ---- Private tile draw methods ----

  _drawFloor(x, y, col, row) {
    const ctx = this.ctx;
    const dark = (col + row) % 2 === 0;
    ctx.fillStyle = dark ? this.colors.floor_dark : this.colors.floor_light;
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Subtle grid line
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x + 0.25, y + 0.25, TILE_SIZE - 0.5, TILE_SIZE - 0.5);
  }

  _drawWall(x, y, col, row) {
    const ctx = this.ctx;
    // Wall face
    ctx.fillStyle = this.colors.wall;
    ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

    // Top highlight (makes wall look like a block)
    const belowIsFloor = this.isWalkable(col, row + 1);
    if (belowIsFloor) {
      ctx.fillStyle = this.colors.wall_top;
      ctx.fillRect(x, y + TILE_SIZE - 6, TILE_SIZE, 6);
    }

    // Edge lines
    ctx.strokeStyle = "#0a1a0e";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x + 0.25, y + 0.25, TILE_SIZE - 0.5, TILE_SIZE - 0.5);
  }

  _drawDesk(x, y, col, row) {
    const ctx = this.ctx;
    ctx.fillStyle = this.colors.desk;
    ctx.fillRect(x + 2, y + 4, TILE_SIZE - 4, TILE_SIZE - 8);
    ctx.fillStyle = this.colors.desk_top;
    ctx.fillRect(x + 2, y + 4, TILE_SIZE - 4, 5);
    ctx.strokeStyle = "#1a3020";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(x + 2.25, y + 4.25, TILE_SIZE - 4.5, TILE_SIZE - 8.5);
  }

  _drawDoor(x, y, col, row) {
    const ctx = this.ctx;
    // Floor underneath
    this._drawFloor(x, y, col, row);

    const meta = this.metaAt(col, row);
    const glow = meta && meta.color ? meta.color : this.colors.door_glow;

    // Door arch
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18;

    // Door frame
    ctx.strokeStyle = glow;
    ctx.lineWidth = 2;
    // Left post
    ctx.beginPath();
    ctx.moveTo(x + 8, y + TILE_SIZE);
    ctx.lineTo(x + 8, y + 10);
    ctx.arcTo(x + 8, y + 4, x + TILE_SIZE / 2, y + 4, 6);
    ctx.arcTo(x + TILE_SIZE - 8, y + 4, x + TILE_SIZE - 8, y + 10, 6);
    ctx.lineTo(x + TILE_SIZE - 8, y + TILE_SIZE);
    ctx.stroke();

    // Door fill (translucent glow)
    ctx.globalAlpha = 0.08 + 0.06 * Math.sin(Date.now() / 700);
    ctx.fillStyle = glow;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Label
    if (meta && meta.label) {
      ctx.font = "600 9px Syne, sans-serif";
      ctx.fillStyle = glow;
      ctx.textAlign = "center";
      ctx.globalAlpha = 0.85;
      ctx.fillText(meta.label, x + TILE_SIZE / 2, y + TILE_SIZE - 6);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  // Staircase: steps that get brighter toward the far end, plus ▲/▼ and the floor it leads to.
  _drawStairs(x, y, col, row) {
    const ctx = this.ctx;
    this._drawFloor(x, y, col, row);

    const meta = this.metaAt(col, row);
    const glow = meta && meta.color ? meta.color : this.colors.door_glow;
    const up = !meta || meta.dir !== "down";
    const steps = 5;
    const stepH = (TILE_SIZE - 14) / steps;

    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10;
    for (let i = 0; i < steps; i++) {
      // Going up, the top step is brightest; going down, the bottom one is.
      const t = up ? 1 - i / steps : (i + 1) / steps;
      ctx.globalAlpha = 0.25 + 0.6 * t;
      ctx.fillStyle = glow;
      ctx.fillRect(x + 6, y + 3 + i * stepH, TILE_SIZE - 12, stepH - 2);
    }
    ctx.globalAlpha = 0.85 + 0.15 * Math.sin(Date.now() / 600);
    ctx.font = "600 9px Syne, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = glow;
    const label = meta && meta.label ? meta.label : "";
    ctx.fillText(`${up ? "▲" : "▼"} ${label}`.trim(), x + TILE_SIZE / 2, y + TILE_SIZE - 2);
    ctx.restore();
  }

  // Draw a glowing hologram projector ring on the floor
  drawHologramBase(worldX, worldY, color) {
    const ctx = this.ctx;
    const cx = worldX - this.camX + TILE_SIZE / 2;
    const cy = worldY - this.camY + TILE_SIZE * 0.75;

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;

    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, TILE_SIZE * 0.6);
    grad.addColorStop(0, color + "60");
    grad.addColorStop(0.5, color + "20");
    grad.addColorStop(1, color + "00");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, TILE_SIZE * 0.6, TILE_SIZE * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ring
    ctx.strokeStyle = color + "90";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, TILE_SIZE * 0.45, TILE_SIZE * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}
