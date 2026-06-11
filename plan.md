# Sahith Bodla — Portfolio Redesign Plan
## "The Building" — A Top-Down RPG Portfolio

---

## Vision

This is not a portfolio website. It is a building you walk through.

You spawn in a lobby. You move your character with WASD. Doors lead to rooms. Each room is a section of Sahith's life — the Interview Room, the Computer Lab, the Kitchen, the Gym, the Lounge. Inside each room, 3D holographic objects float above the floor. Walk up to one, press E (or click it), and a panel opens with the real content — project writeups, recipes, training data, book notes.

The 3D layer and the 2D layer are never competing. The 3D holograms are *inside* the 2D world, floating above the tile floor as glowing objects the sprite walks toward. When a hologram activates, it expands into a full reading/interaction panel that pauses movement.

The result: a portfolio that is genuinely interactive, deeply personal, and technically impressive without being a gimmick. Every design decision serves navigation or storytelling.

---

## Aesthetic Direction

**Overall theme:** Holographic sci-fi meets warm personal space. Think a near-future building where every object has a digital twin floating above it — a glowing 3D projection of what that object *means*, not just what it is.

**Color Palette:**
```
/* World / global */
--bg-world:         #080d0b        /* near-black floor tiles */
--tile-dark:        #0d1510        /* alternating tile color */
--tile-light:       #121e18        /* alternating tile color */
--wall-color:       #0a1a12        /* room walls */
--wall-border:      #1f3d28        /* wall edges, slightly brighter */

/* UI chrome */
--ui-bg:            #0f1a14        /* panel backgrounds */
--ui-border:        #2a4a30        /* panel borders */

/* Hologram base — overridden per room */
--hologram-glow:    #7fff6a40     /* default lime hologram glow */
--hologram-line:    #7fff6a       /* default hologram wireframe color */

/* Room accent colors (bleed into holograms + door glow) */
--room-lobby:       #5ab4ff       /* blue-white — neutral, welcoming */
--room-interview:   #7fff6a       /* lime green — professional, sharp */
--room-lab:         #4fa8ff       /* blue — screens, tech */
--room-kitchen:     #ffb347       /* amber — warm, food */
--room-gym:         #ff6b6b       /* coral-red — intensity */
--room-lounge:      #b8a4ff       /* lavender — calm, personal */

/* Text */
--text-primary:     #e8f5e0
--text-secondary:   #7a9e82
--text-dim:         #3d5e45
--text-mono:        #5ab4ff

/* Sprite */
--sprite-shadow:    rgba(0,0,0,0.4)
```

**Typography:**
- Hologram headers: **"Syne"** — geometric, futuristic
- Panel body / recipe text: **"Source Serif 4"** — editorial, readable
- Labels, stats, code, UI chrome: **"Geist Mono"**
- Room name overlays (big, ambient): Syne at low opacity — like environmental signage

**Motion Philosophy:**
- Sprite movement: immediate, responsive, pixel-aligned. No floatiness.
- Hologram idle: slow rotation + gentle bob. Alive but not distracting.
- Hologram activation: expands outward from the object with a light bloom flash, then settles into the reading panel.
- Room transitions: iris wipe or screen-fade to black, then new room fades in. Not a slide — a door opening.
- Tile animations: subtle scanline shader across the floor for the holographic world feel.

---

## Architecture: The Building

```
                    ┌──────────────────────────────┐
                    │         THE LOBBY             │
                    │   (hub room — world map)      │
                    │                               │
                    │  Five glowing doors:          │
                    │  🟢 Interview Room            │
                    │  🔵 The Computer Lab          │
                    │  🟡 The Kitchen               │
                    │  🔴 The Gym                   │
                    │  🟣 The Lounge                │
                    └──────────────────────────────┘
                           ↕  enter each door

   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
   │  INTERVIEW  │  │  COMPUTER   │  │   KITCHEN   │  │    GYM      │  │   LOUNGE    │
   │    ROOM     │  │    LAB      │  │             │  │             │  │             │
   │             │  │             │  │             │  │             │  │             │
   │ Experience  │  │  Projects   │  │  Cookbook   │  │  Training   │  │  Books/     │
   │ timeline    │  │  multi-     │  │  3D book    │  │  muscle map │  │  Film/Gita/ │
   │ floating    │  │  floor      │  │  recipe     │  │  split data │  │  Interests  │
   │ holograms   │  │  building   │  │  holograms  │  │  holograms  │  │  holograms  │
   └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘
```

---

## The Engine Layer

Before rooms: what powers the building.

### Rendering Stack

Two canvases, stacked:
1. **Bottom canvas (Three.js):** Renders the 3D hologram objects floating in each room. Perspective camera, tilted ~45° down to match the top-down 2D view. Holograms are positioned in 3D space to align with their tile positions in the 2D grid.
2. **Top canvas (2D, HTML Canvas API):** Renders the tile floor, walls, sprite, and NPC elements. This is the "world" layer.

Both canvases are `position: absolute`, same dimensions. The 3D canvas renders only the holograms (transparent background). The 2D canvas renders everything else. The sprite always appears *in front of* the holograms visually, achieved by rendering the sprite last on the 2D canvas.

**Why not full 3D?** A full 3D environment would require modeling rooms, handling collision in 3D, and managing a 3D character — significant scope. The 2D tile world with 3D hologram overlays gives the same visual payoff at a fraction of the complexity, and the aesthetic mismatch (2D sprite, 3D holograms) is the *point* — it looks intentional, like a lo-fi game world where the data objects exist in a different dimension.

### Tile System

The world is a tile grid. Each room is a rectangular grid of tiles (e.g., 20×15 tiles at 32px each → 640×480px room, scaled to viewport). Tiles have types:
- `floor` — walkable
- `wall` — blocks movement
- `door` — triggers room transition on contact
- `hologram` — a tile where a 3D object floats; triggers interaction prompt on proximity (within 1.5 tiles)

Collision detection: simple grid lookup. No physics engine needed.

### Sprite System

- 4-directional sprite sheet (down, left, right, up), 3 frames each (idle, step-left, step-right)
- Sprite is always centered in the viewport; the *room* scrolls around the sprite for large rooms
- Walking animation: frame cycles at 8fps while WASD held
- **Interaction prompt:** When within 1.5 tiles of a hologram, a small "[ E ] Interact" badge appears above the sprite. Press E or click the hologram to activate.
- On mobile: D-pad overlay in the bottom-left, interact button bottom-right

### Hologram System

Each hologram is a Three.js object with:
- A wireframe or low-poly mesh representing what it contains (e.g., floating monitor for a project, floating book for a recipe, floating dumbbell for a workout)
- A soft point light underneath it (accent color of the room) casting a glow circle on the 2D floor tile beneath it — this is the "hologram projector" effect
- Slow Y-axis rotation (0.5 rpm) + vertical bob (±4px, 3s cycle)
- On proximity: rotation speeds up slightly, glow brightens
- On activation: expands with a bloom flash, then the reading panel takes over

---

## Room-by-Room Design

---

### Room 0: The Lobby

**Purpose:** World map and navigation hub. First thing the player sees.

**Layout (top-down):**
```
┌─────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │  ← decorative wall panels
│  ░  [ SAHITH BODLA ]             ░ │
│  ░  [ SWE · ML Systems ]        ░ │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│                                     │
│     🟢door    🔵door    🟡door      │
│  INTERVIEW   LAB     KITCHEN        │
│                                     │
│         (spawn point ★)            │
│                                     │
│         🔴door    🟣door            │
│          GYM      LOUNGE            │
│                                     │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│  ░  [ github ]  [ linkedin ]  ░   │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────────┘
```

**Holograms in lobby:**
- Center: a slowly rotating 3D model of the building itself (low-poly building wireframe) — purely aesthetic, like a directory map
- Near the name plaque: a floating 3D letter "S" in the lobby accent (blue-white) — think a hotel lobby monogram

**Doors:**
- Each door is a glowing archway in its room's accent color
- On approach: door glows brighter, room name appears above it in Syne
- On entry: screen fades to black, new room loads, sprite spawns at that room's entrance

**Ambient touches:**
- Subtle scanline effect on the floor tiles
- Two "reception desk" tile objects (decorative, non-interactive) framing the center
- A welcome NPC at the desk: walk up, press E → a text bubble appears: *"Welcome. The building is yours to explore."*

---

### Room 1: The Interview Room

**Accent:** `#7fff6a` (lime green)
**Vibe:** A formal but warm meeting room — long table, chairs suggested by tile patterns, soft green hologram glow

**Purpose:** Work experience, education, timeline.

**Layout:**
```
┌──────────────────────────────────┐
│  [ exit → lobby ]                │
│                                  │
│   ◈ Amazon SWE          ◈ UIUC  │   ← holograms float above table
│                                  │
│   ══════════════════════════     │   ← tile "table"
│                                  │
│   ◈ Intern 1     ◈ Intern 2     │
│                                  │
│   [whiteboard tile — decorative] │
│                                  │
│              ★ enter             │
└──────────────────────────────────┘
```

**Holograms (one per experience entry):**

Each hologram is a floating **badge/card shape** — a flat hexagonal prism spinning slowly, with the company logo color and name engraved on its face in the hologram color.

- `Amazon SWE (2025–present)` → badge with Amazon smile logo shape
- `UIUC CS+MCS (2021–2025)` → badge with block-I shape
- `Intern 1 / Intern 2` → similar badges for internship experiences

**Interaction panel (press E on a hologram):**
```
┌─────────────────────────────────────────────────────┐
│  ◈  Amazon — Software Development Engineer          │
│     Supply Chain ML · Seattle, WA · 2025–present   │
│─────────────────────────────────────────────────────│
│  ML-based demand forecasting for supply chain ops.  │
│  Working within a cross-functional org on models    │
│  that directly impact inventory decisions.          │
│                                                     │
│  [Python] [PySpark] [AWS SageMaker] [SQL]          │
│─────────────────────────────────────────────────────│
│  [ ← prev ]                          [ next → ]    │
└─────────────────────────────────────────────────────┘
```

**Room detail:** A large Syne watermark "EXPERIENCE" at low opacity on the back wall. A clock on the wall (tile) cycling through timeline years as you approach each hologram.

---

### Room 2: The Computer Lab

**Accent:** `#4fa8ff` (blue)
**Vibe:** A multi-floor server room / hacker lab. Rows of workstations, blinking status lights, screens with scrolling code.

**Purpose:** Personal projects, grouped by category across floors.

**Multi-floor mechanic:**

This room has a staircase tile. Each floor is a separate room grid that loads when you reach the stairs. The floors correspond to project categories:

```
Floor 1 (ground): ML / AI Projects
Floor 2:          Systems / Infrastructure
Floor 3:          Web / Full-stack
Floor B1 (basement): Hardware / Embedded / Other
```

Each floor is a row of **computer workstation tiles**. Walking up to a workstation and pressing E opens that project's panel.

**Hologram above each workstation:** A floating **monitor shape** (flat rectangular box, blue wireframe) with a tiny animated "screen" on its face — scrolling green text, or a simplified version of the project's output (e.g., a tiny graph for an ML project, a network topology for a systems project).

**Staircase hologram:** At the stairs, a floating **floor directory** hologram — a small 3D building cross-section showing all floors with labels. Walk up to it to see what's on each floor before committing.

**Interaction panel (per project):**
```
┌─────────────────────────────────────────────────────┐
│  ◉  [Project Name]                    [Floor 1: ML] │
│─────────────────────────────────────────────────────│
│  One-sentence hook.                                 │
│                                                     │
│  What it does:  ________________________________    │
│  How it works:  ________________________________    │
│  Outcome:       ________________________________    │
│                                                     │
│  [Python] [PyTorch] [AWS] [React]                  │
│                                                     │
│  [ GitHub ↗ ]  [ Demo ↗ ]                         │
│─────────────────────────────────────────────────────│
│  [ ← prev project ]           [ next project → ]   │
└─────────────────────────────────────────────────────┘
```

**Room detail:** Blinking status lights on wall tiles (CSS animation, alternating on/off at different intervals). A "server rack" tile column on the right wall — decorative but atmospheric.

---

### Room 3: The Kitchen

**Accent:** `#ffb347` (amber)
**Vibe:** A professional home kitchen — countertop tiles, a center island, hanging pots suggested by ceiling tiles, warm amber light pooling on the floor.

**Purpose:** 20+ recipes, the 3D interactive cookbook.

**Layout:**
```
┌──────────────────────────────────────┐
│  [ exit → lobby ]                    │
│                                      │
│  [counter] [counter] [counter]       │
│                                      │
│   ◈ cookbook    ◈ spice rack        │   ← main holograms
│                                      │
│   ══ island ══════════════════ ══   │
│                                      │
│   ◈ recipe card  ◈ recipe card     │   ← individual recipe holograms
│   ◈ recipe card  ◈ recipe card     │
│                                      │
│                    ★ enter           │
└──────────────────────────────────────┘
```

**Central hologram — The Cookbook:**

The 3D cookbook object from the earlier design spec lives here as the primary hologram. A hardcover book floating above the kitchen island, slowly rotating, amber light pooling beneath it. Press E to open it.

Opening the cookbook: the room fades slightly and the cookbook expands into the full interactive cookbook UI (full spec in the earlier design doc — page-flip, recipe index on left page, recipe detail on right, per-step 3D scenes).

**Individual recipe holograms:**

Around the perimeter counters, smaller holograms float — each is a **recipe card shape** (a flat oval or index-card geometry, amber wireframe) with the recipe name on its face. These are shortcuts: instead of browsing the cookbook, walk directly to a recipe card and press E to open that recipe's detail panel directly.

Filter mechanic without a filter bar: a **spice rack hologram** near the entrance — a floating rack of small bottles, each labeled with a filter tag (`Bulk`, `Cut`, `Quick`, `Indian`, etc.). Press E on the spice rack → a small selection wheel appears → choose a tag → only the matching recipe card holograms remain glowing; others dim.

**Interaction panel (per recipe):**
Same 2D recipe detail panel from the earlier spec — ingredients, macros bar chart, step-by-step with 3D step scenes, "why I make this" blurb.

**Room detail:** Amber point light in ceiling center tile. Subtle steam particle effect rising from a "stove" tile cluster. A cutting board tile with a knife sprite on the counter — purely decorative but adds warmth.

---

### Room 4: The Gym

**Accent:** `#ff6b6b` (coral-red)
**Vibe:** A training facility — rubber tile floor pattern, squat rack outlines, chalk dust particles, red overhead light strips.

**Purpose:** Training split, interactive muscle map, training philosophy.

**Layout:**
```
┌──────────────────────────────────────┐
│  [ exit → lobby ]                    │
│                                      │
│  [rack][rack][rack]  ◈ muscle map   │
│                                      │
│   ◈ Day 1     ◈ Day 2               │
│   Chest+Back  Legs+Shoulders         │
│                                      │
│   ◈ Day 3     ◈ Day 4               │
│   Push        Pull                   │
│                                      │
│  ◈ science     ◈ running log        │
│                                      │
│                    ★ enter           │
└──────────────────────────────────────┘
```

**Primary hologram — Muscle Map:**

A floating 3D human body silhouette — low-poly, wireframe style. Muscle groups are colored by training frequency (full red = primary focus, amber = secondary, dim = indirect). The body slowly rotates in place, showing both anterior and posterior sides.

Press E → the full interactive muscle map panel opens (SVG-based, clickable muscle groups, connecting to the relevant training day as specced in the earlier design doc).

**Training Day holograms:**

Four floating **dumbbell shapes** (simple barbell geometry, red wireframe + accent glow), one per training day. Walk up, press E → accordion-style exercise list opens with sets/reps, volume targets.

**Science Panel hologram:**

A floating **beaker/flask shape** — the science callout. Press E → the three training philosophy panels open (mechanical tension, volume, progressive overload) styled as scientific asides.

**Room detail:** Rubber tile floor texture (CSS grid pattern). Chalk dust particle effect near the rack tiles. A PR board on the wall — a tile cluster that displays 3 "personal record" stats (bench, squat, deadlift or whatever your actual numbers are). A motivational Syne watermark on the back wall at low opacity: "PROGRESSIVE OVERLOAD."

---

### Room 5: The Lounge

**Accent:** `#b8a4ff` (lavender)
**Vibe:** A cozy personal library/living room — bookshelves on the walls, a reading corner suggested by tiles, warm but dim lighting, a record player tile in the corner.

**Purpose:** Books (including Gita), TV/film, other personal interests.

**Layout:**
```
┌──────────────────────────────────────┐
│  [shelf][shelf][shelf][shelf][shelf] │  ← bookshelf wall
│                                      │
│   ◈ bookshelf   ◈ now reading       │
│                                      │
│   ┌─────────────────────┐           │
│   │  reading nook tiles │  ◈ Gita  │
│   └─────────────────────┘           │
│                                      │
│   ◈ TV/Film     ◈ interests        │
│                                      │
│  [record player tile]  ★ enter      │
└──────────────────────────────────────┘
```

**Bookshelf hologram:**

The CSS 3D bookshelf from the earlier spec exists here as the interactive object. A floating rectangular frame with book spines rendered inside it — press E → the bookshelf expands into the filterable book list (All / Favorites / ML-Tech / Philosophy / Fiction).

**Gita hologram:**

A special standalone hologram — a floating **lotus flower** or **conch shell** shape (simple Three.js geometry, lavender glow, slightly larger and more prominent than other holograms). Press E → a full-screen panel opens with your personal notes on the Bhagavad Gita, favorite verses, and what it means to you. This hologram has a distinct ambient pulse — it breathes slowly, drawing the eye.

**TV/Film hologram:**

A floating **CRT television shape** (retro box geometry, lavender wireframe, tiny animated screen face). Press E → film and TV card grid opens (categorized, one-sentence takes, emotional tags).

**Interests hologram:**

A floating **compass or globe shape**. Press E → the freeform personal interests paragraph appears — cricket, nutrition science, Bay Area ambitions, etc. No structured cards here — just prose, your actual voice.

**Room detail:** Warm lavender ambient light from ceiling. A **record player tile** in the corner with a slowly spinning disc (CSS animation). Bookshelf tiles along the north wall with pixel-art book spines. A floor lamp tile casting a soft circle of lavender on nearby tiles.

---

## Global UI Elements

### HUD (Heads-Up Display)

Minimal overlay that never obscures the world:

```
┌────────────────────────────────────────────┐
│ [room name]                  [WASD to move]│  ← top bar, semi-transparent
│                                            │
│                  (world)                   │
│                                            │
│ [minimap]              [E: interact badge] │  ← bottom bar when near hologram
└────────────────────────────────────────────┘
```

- **Room name:** Top-left, Geist Mono, current room in accent color. Fades in on room entry.
- **Controls hint:** Top-right, tiny, fades out after 10 seconds then reappears on first movement stall >5 seconds.
- **Minimap:** Bottom-left, small. Shows the lobby with 5 door dots. Current room highlighted. Purely navigational — not a map of the room interior.
- **Interact badge:** Bottom-center, appears on proximity. `[ E ]  Open Cookbook` etc. — contextual label per hologram.
- **Mobile D-pad:** Bottom-left replaces minimap on touch devices. Interact button bottom-right.

### Reading Panel (overlay, any room)

When a hologram is activated, movement pauses and a panel slides in:

```
┌───────────────────────────────────────────────────┐
│  [hologram icon]  Panel Title          [ ✕ close ]│
│─────────────────────────────────────────────────── │
│                                                   │
│  Content area (scrollable, Source Serif 4)        │
│                                                   │
│─────────────────────────────────────────────────── │
│  [ ← prev ]   [tag pills]             [ next → ] │
└───────────────────────────────────────────────────┘
```

Close: press E again, press Escape, click ✕, or click outside the panel. Movement resumes immediately.

Panel width: 60% of viewport on desktop, full-width on mobile.

### Pause / About Screen

Press `P` or click a small avatar icon (top-right): pauses the world, shows a full-screen About panel — the 3–4 sentence narrative, headshot/bitmoji, quick stats, contact links. This replaces a traditional About section — it's accessible from anywhere in the building.

---

## Technical Implementation

### File Structure

```
/
├── index.html
├── style.css
├── js/
│   ├── engine/
│   │   ├── world.js          ← tile grid, room loading, collision detection
│   │   ├── sprite.js         ← character movement, animation, WASD handler
│   │   ├── hologram.js       ← Three.js hologram system, proximity detection
│   │   ├── panel.js          ← reading panel open/close/populate
│   │   └── camera.js         ← viewport scroll to follow sprite
│   ├── rooms/
│   │   ├── lobby.js          ← lobby tile map + hologram configs
│   │   ├── interview.js      ← interview room tile map + holograms
│   │   ├── lab.js            ← computer lab, multi-floor logic
│   │   ├── kitchen.js        ← kitchen room + cookbook hologram
│   │   ├── gym.js            ← gym room + muscle map
│   │   └── lounge.js         ← lounge room + bookshelf/Gita
│   ├── holograms/
│   │   ├── cookbook.js       ← 3D book object + page-flip (from earlier spec)
│   │   ├── muscleMap.js      ← 3D body silhouette + SVG panel
│   │   ├── monitor.js        ← computer workstation hologram
│   │   ├── badge.js          ← experience badge hologram
│   │   ├── recipeCard.js     ← recipe card hologram
│   │   └── primitives.js     ← shared geometries (dumbbell, flask, book, CRT)
│   └── data/
│       ├── recipes.js        ← 20+ recipe objects
│       ├── projects.js       ← project objects by floor/category
│       ├── experience.js     ← work/education entries
│       ├── training.js       ← split data, exercise lists
│       └── shelf.js          ← books, films, interests
├── sprites/
│   └── character.png         ← 4-direction sprite sheet
├── tilesets/
│   └── rooms.png             ← tile artwork (floor, walls, furniture)
├── images/
│   ├── recipes/
│   └── projects/
└── svg/
    ├── body-anterior.svg
    └── body-posterior.svg
```

### Rendering Architecture

**Two-canvas stack:**

```html
<div id="world-container">
  <canvas id="hologram-canvas"></canvas>  <!-- Three.js, z-index 1 -->
  <canvas id="world-canvas"></canvas>     <!-- 2D tile world, z-index 2 -->
  <div id="hud"></div>                    <!-- HUD overlay, z-index 3 -->
  <div id="panel"></div>                  <!-- Reading panel, z-index 4 -->
</div>
```

- `hologram-canvas`: Three.js renderer, `alpha: true`, `premultipliedAlpha: false`. Transparent background — only holograms render.
- `world-canvas`: HTML Canvas 2D context. Renders tiles, walls, sprite. Sprite renders *after* tiles but the hologram canvas is beneath this — so holograms appear *behind* the sprite, which is correct.
- Hologram world positions are converted to screen positions each frame so they align with their tile coordinates despite being on a separate canvas.

**Why this works:** The sprite always looks like it's walking *up to* the hologram (hologram behind, sprite in front) which is exactly the right read — the hologram is a floating object in the room, the sprite is the physical character.

### Tile Map Format

Each room is defined as a 2D array of tile codes:

```js
// lobby.js
export const lobbyMap = [
  "WWWWWWWWWWWWWWWWWWWW",
  "W..................W",
  "W..D1....D2....D3..W",  // D1=interview door, D2=lab, D3=kitchen
  "W..................W",
  "W.....H0.......H0..W",  // H0=lobby hologram
  "W..................W",
  "W....S.............W",  // S=spawn point
  "W..................W",
  "W..D4.......D5.....W",  // D4=gym, D5=lounge
  "W..................W",
  "WWWWWWWWWWWWWWWWWWWW",
];

// tile key
const TILES = {
  W: "wall",
  ".": "floor",
  D1: "door-interview",
  H0: "hologram-lobby-dir",
  S: "spawn",
  // etc.
};
```

### Sprite Sheet Spec

4 directions × 3 frames = 12 frames. Each frame: 32×48px. Layout:

```
Row 0: down-idle,  down-walk-L,  down-walk-R
Row 1: left-idle,  left-walk-L,  left-walk-R
Row 2: right-idle, right-walk-L, right-walk-R
Row 3: up-idle,    up-walk-L,    up-walk-R
```

Can be generated with a pixel art tool (Aseprite, Piskel) or use a free top-down RPG character sprite as a placeholder during development.

### Hologram Proximity System

Each frame:
1. Get sprite tile position `(sx, sy)`
2. For each hologram in the current room at `(hx, hy)`:
   - `dist = Math.sqrt((sx-hx)² + (sy-hy)²)`
   - If `dist < 1.5`: show interact badge, set `nearestHologram = h`
   - If `dist < 2.5`: increase hologram glow intensity (lerp toward bright)
   - Else: normal glow intensity
3. On `E` keydown: if `nearestHologram` exists, call `panel.open(nearestHologram.data)`

### Room Transition

```
1. Sprite touches door tile
2. Fade world-canvas to black (0.3s)
3. Unload current room: clear tile map, remove Three.js hologram objects
4. Load new room: build tile map, instantiate holograms
5. Set sprite spawn position
6. Fade in (0.3s)
7. Show room name briefly in center (Syne, 2s)
```

---

## Phased Build Plan

**Phase 0 — Engine Core (2–3 weekends)**
- `world.js`: tile grid renderer, collision detection, camera follow
- `sprite.js`: WASD movement, animation, 4-direction sprite sheet
- `hologram.js`: Three.js canvas, one placeholder hologram floating in correct tile position
- `panel.js`: panel open/close, keyboard handlers
- Lobby room only: doors (no destinations yet), spawn, basic tiles
- Goal: you can walk around the lobby, approach a hologram, press E, panel opens

**Phase 1 — Interview Room + Lab Floor 1 (1–2 weekends)**
- `interview.js`: experience badge holograms, interaction panels populated with real data
- `lab.js`: Floor 1 (ML projects), monitor holograms, project panels
- Room transitions: lobby ↔ interview, lobby ↔ lab
- Staircase mechanic (even if only one floor for now)

**Phase 2 — The Kitchen (2–3 weekends)**
- `kitchen.js`: room layout, spice rack filter, recipe card holograms
- `cookbook.js`: 3D book object, page-flip, recipe index + detail panel
- Per-step 3D scene library (5–6 scene types: marinate, sauté, simmer, bake, chop, serve)
- All 20+ recipes entered in `recipes.js`

**Phase 3 — The Gym (1–2 weekends)**
- `gym.js`: room layout, training day holograms
- `muscleMap.js`: 3D body silhouette hologram + SVG panel
- Training data, science callout panel
- PR board tile

**Phase 4 — The Lounge (1–2 weekends)**
- `lounge.js`: bookshelf hologram, Gita hologram (lotus), CRT TV hologram, compass hologram
- Books, films, interests data + panels
- CSS 3D bookshelf panel

**Phase 5 — Remaining Lab Floors (1 weekend)**
- Floor 2 (Systems), Floor 3 (Web), Floor B1 (Hardware/Other)
- Floor directory hologram

**Phase 6 — Polish (1–2 weekends)**
- Mobile D-pad and touch controls
- Minimap HUD
- Pause/About screen (P key)
- Scanline floor shader
- Particle effects (steam, chalk dust, record player)
- Sound design: ambient room tones, footstep sounds, hologram activation chime (all optional, opt-in via settings)
- Performance audit: hologram lazy-init, sprite sheet caching

**Phase 7 — Optional Extensions**
- NPC characters in rooms (non-interactive ambient figures)
- MCP endpoint so AI agents can query your projects or recipes by room
- Secrets: hidden rooms, easter egg holograms
- Save state: localStorage remembers which holograms you've visited (read indicator)

---

## What Makes This Portfolio Uniquely Yours

1. **It is literally a building you walk through.** No other portfolio in your peer group — or frankly most of the industry — does this. It's memorable in a way that no amount of scroll animation or 3D canvas decorations can match.

2. **The interaction model matches the content.** Walking up to a computer to read about a project is more immersive than clicking a card. Opening the cookbook hologram to browse recipes is more satisfying than a filter bar. The medium *is* the message.

3. **The 2D sprite / 3D hologram aesthetic is intentional.** The lo-fi game world contrasted with the hi-fi 3D data objects creates a visual language: the sprite is you (physical, limited, navigating), the holograms are your work (floating, persistent, dimensional). That's a coherent idea, not just a style choice.

4. **The Gita hologram in the Lounge** will be the most talked-about thing on this site. A SWE portfolio with a glowing lotus hologram containing your personal notes on Sanskrit philosophy is genuinely singular.

5. **It rewards exploration.** Visitors who spend 5 minutes will find things visitors who spend 1 minute won't. That's rare. It respects the people who are actually curious about you.

---

## Holographic Panel Effect — CSS Foil System

**Reference:** [simeydotme/pokemon-cards-css](https://github.com/simeydotme/pokemon-cards-css)
**Treatment:** Subtle — tilt + specular highlight only. No rainbow shift. Feels like premium etched glass, not trading card foil.

---

### What the Effect Does

Every reading panel (project card, recipe card, experience card, book entry, etc.) behaves like a physical holographic card held in your hand. As the mouse moves across it:

1. **3D tilt** — the panel rotates subtly on X and Y axes, giving it physical depth via CSS `perspective` + `rotateX/rotateY`
2. **Specular highlight** — a soft white glare spot tracks the mouse position, like light catching a glossy surface
3. **Edge shimmer** — a very faint linear gradient sweeps across the panel border as the angle changes, catching the room's accent color
4. **Surface texture** — a near-invisible noise layer at low opacity gives the panel face a slight material quality, like frosted glass or brushed metal

No rainbow. No sparkle texture. The effect is restrained enough that a visitor might not consciously notice it — they'll just feel that the panels have *weight*.

---

### How It Works (Technical)

The Pokemon card implementation tracks `mousemove` relative to the card's bounding box, converts to normalized coordinates `(rx, ry)` in `[-1, 1]`, and drives three CSS custom properties:

```js
card.addEventListener('mousemove', (e) => {
  const rect = card.getBoundingClientRect();
  const rx = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;  // -1 to 1
  const ry = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;  // -1 to 1

  card.style.setProperty('--rx', rx);
  card.style.setProperty('--ry', ry);
  card.style.setProperty('--mx', (e.clientX - rect.left) / rect.width * 100 + '%');
  card.style.setProperty('--my', (e.clientY - rect.top)  / rect.height * 100 + '%');
});

card.addEventListener('mouseleave', () => {
  // Smoothly spring back to flat — use CSS transition on transform
  card.style.setProperty('--rx', 0);
  card.style.setProperty('--ry', 0);
});
```

Those custom properties drive CSS:

```css
.panel-card {
  /* Base */
  position: relative;
  border-radius: 12px;
  background: var(--ui-bg);
  border: 1px solid var(--ui-border);
  overflow: hidden;

  /* 3D tilt */
  transform-style: preserve-3d;
  transform:
    perspective(800px)
    rotateX(calc(var(--ry, 0) * -6deg))   /* max ±6° tilt */
    rotateY(calc(var(--rx, 0) *  6deg));

  /* Smooth spring-back on mouse leave */
  transition: transform 0.4s cubic-bezier(0.23, 1, 0.32, 1);
  will-change: transform;
}

/* Specular highlight layer */
.panel-card::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 2;

  background: radial-gradient(
    circle at var(--mx, 50%) var(--my, 50%),
    rgba(255, 255, 255, 0.08) 0%,     /* soft glare at cursor */
    rgba(255, 255, 255, 0.02) 40%,
    transparent 70%
  );

  opacity: 0;
  transition: opacity 0.2s ease;
}

.panel-card:hover::before {
  opacity: 1;
}

/* Edge shimmer layer — accent color catch */
.panel-card::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 1;

  background: linear-gradient(
    calc(135deg + var(--rx, 0) * 20deg),  /* angle shifts with tilt */
    transparent 30%,
    rgba(var(--room-accent-rgb), 0.04) 50%,
    transparent 70%
  );

  /* Note: --room-accent-rgb is set per-room:
     Interview: 127,255,106   (lime)
     Lab:       79,168,255    (blue)
     Kitchen:   255,179,71    (amber)
     Gym:       255,107,107   (red)
     Lounge:    184,164,255   (lavender)  */
}

/* Surface texture — near-invisible noise */
.panel-card .panel-texture {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 3;
  opacity: 0.025;
  background-image: url('/images/noise.png');  /* tileable noise texture, ~128×128px */
  background-size: 128px;
  mix-blend-mode: overlay;
}
```

---

### Room-Adaptive Accent

Each room sets `--room-accent-rgb` on its panel container so the edge shimmer inherits the room's color without any JS per-card logic:

```css
/* Set once on the room panel wrapper when a room loads */
[data-room="interview"] .panel-card { --room-accent-rgb: 127, 255, 106; }
[data-room="lab"]       .panel-card { --room-accent-rgb: 79,  168, 255; }
[data-room="kitchen"]   .panel-card { --room-accent-rgb: 255, 179, 71;  }
[data-room="gym"]       .panel-card { --room-accent-rgb: 255, 107, 107; }
[data-room="lounge"]    .panel-card { --room-accent-rgb: 184, 164, 255; }
```

This means the same `panel-card` class works everywhere — the holographic shimmer *feels different in each room* without any code duplication. A recipe panel in the Kitchen catches amber light. A project panel in the Lab catches blue. The effect is cohesive but room-aware.

---

### Gyroscope Support (Mobile)

On touch devices, mouse position doesn't exist. Replace the `mousemove` handler with `DeviceOrientation`:

```js
if (window.DeviceOrientationEvent) {
  window.addEventListener('deviceorientation', (e) => {
    // beta = front-back tilt (-180 to 180), gamma = left-right tilt (-90 to 90)
    const rx = Math.max(-1, Math.min(1, e.gamma / 20));  // normalize to -1..1
    const ry = Math.max(-1, Math.min(1, e.beta  / 20));

    activePanel?.style.setProperty('--rx', rx);
    activePanel?.style.setProperty('--ry', ry);
    // mx/my: set to center (50%) on mobile — no cursor to track
    activePanel?.style.setProperty('--mx', '50%');
    activePanel?.style.setProperty('--my', '50%');
  });
}
```

The panel physically tilts as the user rotates their phone. The specular highlight stays centered (no cursor), but the tilt + edge shimmer respond to real device orientation. It feels like holding a holographic card in your hand — which is exactly the metaphor.

---

### Interaction States

```
Default (no hover):  flat, no specular, border at --ui-border opacity
Hover entry:         tilt activates over 100ms, specular fades in over 200ms
Mouse tracking:      tilt + specular track cursor position in real time
Mouse leave:         spring-back over 400ms cubic-bezier(0.23, 1, 0.32, 1)
Panel close (E/Esc): tilt instantly resets (no spring — panel is leaving the DOM)
```

---

### Special Case: The Gita Panel

The Gita hologram in the Lounge gets one additional treatment not applied to other panels — a **slow iridescent border pulse** that cycles through lavender → white → lavender over ~4 seconds, independent of mouse position. This is the only panel with any autonomous motion in its surface effect, and it's kept extremely subtle (opacity 0.15 → 0.3 → 0.15 on the border gradient). It signals that this object is different without breaking the restrained aesthetic.

```css
@keyframes gita-pulse {
  0%, 100% { border-color: rgba(184, 164, 255, 0.2); }
  50%       { border-color: rgba(220, 210, 255, 0.45); }
}

.panel-card[data-hologram="gita"] {
  animation: gita-pulse 4s ease-in-out infinite;
}
```

---

### Performance Notes

- `will-change: transform` on `.panel-card` promotes it to its own compositor layer — tilt is GPU-driven with no layout reflow
- The `::before` and `::after` pseudo-elements are composited separately; `pointer-events: none` ensures they never interfere with panel scrolling
- The noise texture is a single small PNG (`~4KB`), tiled via `background-size: 128px` — no performance cost
- Only the **active panel** (currently open) has the mouse/gyro listener attached. Listeners are removed on panel close. Never more than one active at a time.
- `cubic-bezier(0.23, 1, 0.32, 1)` is the same easing curve used in the Pokemon card reference — it produces a natural physical spring-back that feels like releasing a card, not a CSS ease-out