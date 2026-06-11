// ============================================
// sprite.js — Character movement & animation
// ============================================

import { TILE_SIZE, SPRITE_W, SPRITE_H, T } from "./world.js";

const SPEED = 3; // px per frame
const FRAME_RATE = 8; // animation fps

const DIR = { DOWN: 0, LEFT: 1, RIGHT: 2, UP: 3 };

export class Sprite {
  constructor(world) {
    this.world = world;

    // World position (top-left of sprite bbox)
    this.x = 0;
    this.y = 0;

    // Facing direction
    this.dir = DIR.DOWN;
    this.moving = false;

    // Animation
    this.frame = 0; // 0=idle, 1=walk-L, 2=walk-R
    this.frameTimer = 0;
    this.frameMs = 1000 / FRAME_RATE;
    this.lastFrameTime = 0;

    // Keyboard state
    this.keys = { w: false, a: false, s: false, d: false };

    // Colors for drawn sprite (no sprite sheet needed for Phase 0)
    this.bodyColor = "#7fff6a";
    this.shadowColor = "rgba(0,0,0,0.35)";

    this._bindKeys();
  }

  // Place sprite at tile coords
  setPosition(col, row) {
    this.x = col * TILE_SIZE + (TILE_SIZE - SPRITE_W) / 2;
    this.y = row * TILE_SIZE + (TILE_SIZE - SPRITE_H) / 2;
  }

  getWorldCenter() {
    return {
      x: this.x + SPRITE_W / 2,
      y: this.y + SPRITE_H / 2,
    };
  }

  getTile() {
    const cx = this.x + SPRITE_W / 2;
    const cy = this.y + SPRITE_H * 0.75; // use feet for tile detection
    return {
      col: Math.floor(cx / TILE_SIZE),
      row: Math.floor(cy / TILE_SIZE),
    };
  }

  update(delta) {
    let dx = 0,
      dy = 0;
    if (this.keys.w) dy -= SPEED;
    if (this.keys.s) dy += SPEED;
    if (this.keys.a) dx -= SPEED;
    if (this.keys.d) dx += SPEED;

    // Normalize diagonal
    if (dx !== 0 && dy !== 0) {
      dx *= 0.707;
      dy *= 0.707;
    }

    this.moving = dx !== 0 || dy !== 0;

    if (dx !== 0 || dy !== 0) {
      // Direction
      if (Math.abs(dy) >= Math.abs(dx)) this.dir = dy > 0 ? DIR.DOWN : DIR.UP;
      else this.dir = dx > 0 ? DIR.RIGHT : DIR.LEFT;

      // Collision — try X then Y separately (allows wall sliding)
      this._tryMove(dx, 0);
      this._tryMove(0, dy);
    }

    // Animate
    this.frameTimer += delta;
    if (this.frameTimer >= this.frameMs) {
      this.frameTimer = 0;
      if (this.moving) {
        this.frame = this.frame === 1 ? 2 : 1;
      } else {
        this.frame = 0;
      }
    }
  }

  _tryMove(dx, dy) {
    const nx = this.x + dx;
    const ny = this.y + dy;

    // Check four corners of sprite hitbox (slightly inset)
    const margin = 4;
    const corners = [
      { x: nx + margin, y: ny + SPRITE_H * 0.5 },
      { x: nx + SPRITE_W - margin, y: ny + SPRITE_H * 0.5 },
      { x: nx + margin, y: ny + SPRITE_H - margin },
      { x: nx + SPRITE_W - margin, y: ny + SPRITE_H - margin },
    ];

    const canMove = corners.every((c) => {
      const col = Math.floor(c.x / TILE_SIZE);
      const row = Math.floor(c.y / TILE_SIZE);
      return this.world.isWalkable(col, row);
    });

    if (canMove) {
      this.x = nx;
      this.y = ny;
    }
  }

  // Render sprite as a simple drawn character (no sprite sheet for now)
  render(ctx, camX, camY) {
    const sx = Math.round(this.x - camX);
    const sy = Math.round(this.y - camY);

    // Shadow ellipse
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(sx + SPRITE_W / 2, sy + SPRITE_H - 4, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Body — a simple pixel-art style figure
    ctx.save();

    // Walk bob
    const bobY = this.moving ? Math.sin(Date.now() / 120) * 1.5 : 0;

    // Legs
    const legOffset = this.frame === 1 ? 3 : this.frame === 2 ? -3 : 0;
    ctx.fillStyle = "#1a2e1d";
    // Left leg
    ctx.fillRect(sx + 9, sy + SPRITE_H * 0.62 + bobY + legOffset, 6, SPRITE_H * 0.3);
    // Right leg
    ctx.fillRect(sx + 17, sy + SPRITE_H * 0.62 + bobY - legOffset, 6, SPRITE_H * 0.3);

    // Body
    const bodyGrad = ctx.createLinearGradient(sx, sy + SPRITE_H * 0.28, sx, sy + SPRITE_H * 0.65);
    bodyGrad.addColorStop(0, "#2a4a2e");
    bodyGrad.addColorStop(1, "#1a3020");
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(sx + 7, sy + SPRITE_H * 0.3 + bobY, SPRITE_W - 14, SPRITE_H * 0.35);

    // Head
    ctx.fillStyle = "#c8a882";
    ctx.fillRect(sx + 10, sy + SPRITE_H * 0.08 + bobY, SPRITE_W - 20, SPRITE_H * 0.24);

    // Hair
    ctx.fillStyle = "#1a0f00";
    ctx.fillRect(sx + 10, sy + SPRITE_H * 0.08 + bobY, SPRITE_W - 20, SPRITE_H * 0.08);

    // Eyes — direction dependent
    ctx.fillStyle = "#111";
    if (this.dir === DIR.DOWN) {
      ctx.fillRect(sx + 12, sy + SPRITE_H * 0.17 + bobY, 3, 2);
      ctx.fillRect(sx + 18, sy + SPRITE_H * 0.17 + bobY, 3, 2);
    } else if (this.dir === DIR.UP) {
      // Back of head, no eyes visible
    } else if (this.dir === DIR.LEFT) {
      ctx.fillRect(sx + 11, sy + SPRITE_H * 0.17 + bobY, 3, 2);
    } else {
      ctx.fillRect(sx + 19, sy + SPRITE_H * 0.17 + bobY, 3, 2);
    }

    // Accent glow on shirt — matches current room (passed in)
    ctx.globalAlpha = 0.15;
    ctx.fillStyle = this.bodyColor;
    ctx.fillRect(sx + 7, sy + SPRITE_H * 0.3 + bobY, SPRITE_W - 14, SPRITE_H * 0.35);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  // ---- Input handling ----

  _bindKeys() {
    window.addEventListener("keydown", (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") {
        this.keys.w = true;
        e.preventDefault();
      }
      if (k === "s" || k === "arrowdown") {
        this.keys.s = true;
        e.preventDefault();
      }
      if (k === "a" || k === "arrowleft") {
        this.keys.a = true;
        e.preventDefault();
      }
      if (k === "d" || k === "arrowright") {
        this.keys.d = true;
        e.preventDefault();
      }
    });

    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      if (k === "w" || k === "arrowup") this.keys.w = false;
      if (k === "s" || k === "arrowdown") this.keys.s = false;
      if (k === "a" || k === "arrowleft") this.keys.a = false;
      if (k === "d" || k === "arrowright") this.keys.d = false;
    });
  }

  // Mobile D-pad
  pressKey(dir) {
    this.keys[dir] = true;
  }
  releaseKey(dir) {
    this.keys[dir] = false;
  }
  releaseAll() {
    this.keys = { w: false, a: false, s: false, d: false };
  }
}
