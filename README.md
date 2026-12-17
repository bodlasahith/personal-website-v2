# The Building

A portfolio you walk through: a top-down pixel-art building where each room is part of my life (work, projects, cooking, training, books) and the content floats above the floor as 3D holograms. Walk up, press **E**, read.

![The lobby: doors to each room, holograms floating over their pads](docs/lobby.jpg)

| Computer Lab | Opening a project |
| --- | --- |
| ![Computer Lab with project monitors](docs/lab.jpg) | ![A project panel in the Computer Lab](docs/lab-panel.jpg) |

<sub>Headless-Chromium captures with fallback fonts (the cloud runner can't reach Google Fonts).</sub>

**Status:** work in progress. The engine and lobby work; the Interview Room and Computer Lab have real content; Kitchen, Gym and Lounge are "under construction" rooms. The full design and build order are in [`plan.md`](plan.md).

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

Walk onto a glowing door to change rooms.

## What's technically interesting

- **Two stacked canvases:** a 2D canvas draws the tile world and the sprite; a transparent Three.js canvas on top draws the holograms. Each frame, every hologram's pad is converted to a screen pixel, a ray is cast from the 3D camera through that pixel onto the floor plane, and the hologram is placed there and scaled to about one tile, so the 3D layer stays locked to the 2D camera at any window size (`js/engine/hologram.js`).
- **Rooms are data:** each room is a tile grid plus a `meta` map (doors, hologram anchors) and hologram definitions (`js/rooms/*.js`), so adding a room doesn't touch the engine.

## Layout

```
index.html, style.css
js/main.js            game loop, room loading, doors, interaction
js/engine/            world (tiles, camera), sprite, hologram (Three.js), panel
js/rooms/             lobby, interview, lab, placeholder rooms
plan.md               design + phased build plan
```
