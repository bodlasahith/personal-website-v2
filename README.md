# The Building

A portfolio you walk through: a top-down pixel-art building where each room is part of my life (work, projects, cooking, training, books) and the content floats above the floor as 3D holograms. Walk up, press **E**, read.

![The lobby: doors to each room, holograms floating over their pads](docs/lobby.jpg)

| Computer Lab | Opening a project |
| --- | --- |
| ![Computer Lab ground floor: ML project monitors, floor directory, stairs up and down](docs/lab.jpg) | ![A project panel in the Computer Lab](docs/lab-panel.jpg) |

Or skip the walking: **Quick view** (button, `L`, or `/#quick`) lists everything as plain text.

![Quick view: every room's holograms as a plain list](docs/quick-view.jpg)

<sub>Headless-Chromium captures with fallback fonts (the cloud runner can't reach Google Fonts).</sub>

**Status:** work in progress. The engine and lobby work; the Interview Room and the four-floor Computer Lab have real content; Kitchen, Gym and Lounge are "under construction" rooms. The full design and build order are in [`plan.md`](plan.md).

## Run it locally

No build step. It's plain ES modules, so it needs to be served over HTTP (opening `index.html` from disk won't load the modules):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Three.js 0.160 loads from unpkg via an import map in `index.html`.

## Controls

| Key | Action |
| --- | --- |
| WASD | Walk |
| E | Open the hologram you're standing near |
| Esc | Close a panel |
| P | About |
| L | Quick view: every room's content as a plain list (also the **☰ Quick view** button, or link to `/#quick`) |

Don't want to walk? **Quick view** lists every hologram in the building, room by room; pick one to open the same panel, close it to return to the list.

Walk onto a glowing door to change rooms. In the Computer Lab, walk onto a staircase (▲ up on the right, ▼ down on the left) to change floors: Ground = ML / AI, Floor 2 = Systems, Floor 3 = Web, Basement = Hardware. The Floor Directory hologram beside the stairs lists what is on each floor.

## What's technically interesting

- **Two stacked canvases:** a 2D canvas draws the tile world and the sprite; a transparent Three.js canvas on top draws the holograms. Each frame, every hologram's pad is converted to a screen pixel, a ray is cast from the 3D camera through that pixel onto the floor plane, and the hologram is placed there and scaled to about one tile, so the 3D layer stays locked to the 2D camera at any window size (`js/engine/hologram.js`).
- **Rooms are data:** each room is a tile grid plus a `meta` map (doors, hologram anchors) and hologram definitions (`js/rooms/*.js`), so adding a room doesn't touch the engine.
- **Quick view is generated from the same room data:** `js/engine/quickview.js` walks the room registry, so the list never drifts from what's in the building. It's real HTML (headings, buttons, focus handling), which also makes the content reachable by keyboard and screen reader instead of only by walking.
- **Lab floors are generated from the project list:** each project in `js/data/projects.js` names its floor, and `js/rooms/lab.js` builds one room grid per floor (workstations, stairs, directory) from it. Adding a project is one entry; it shows up on the right floor and in every floor's directory.

## Layout

```
index.html, style.css
js/main.js            game loop, room loading, doors, interaction
js/engine/            world (tiles, camera), sprite, hologram (Three.js), panel
js/rooms/             lobby, interview, lab (all floors), placeholder rooms
js/data/projects.js   Computer Lab project content, one entry per monitor
plan.md               design + phased build plan
```
