// ============================================
// hologram.js — Three.js hologram system
// ============================================

import * as THREE from "three";
import { TILE_SIZE } from "./world.js";

const PROXIMITY_TILES = 1.8; // interact distance in tiles
const GLOW_NEAR = 0.8; // extra glow intensity when close

// Scratch objects for update(), reused every frame
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hit = new THREE.Vector3();

export class HologramSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.holograms = [];
    this.time = 0;

    this._initThree();
  }

  _initThree() {
    this.scene = new THREE.Scene();

    // Camera positioned above, looking down at ~45° — matches top-down 2D perspective
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 500);
    this.camera.position.set(0, 12, 10);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Ambient + point light for hologram objects
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambient);

    this.pointLight = new THREE.PointLight(0x7fff6a, 2, 30);
    this.pointLight.position.set(0, 8, 4);
    this.scene.add(this.pointLight);
  }

  resize(w, h) {
    this.canvas.width = w;
    this.canvas.height = h;
    this.renderer.setSize(w, h, false);
    this.viewW = w;
    this.viewH = h;
    // Without this the projection stays 1:1 and every hologram is stretched
    // and drawn away from its pad.
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // Clear all holograms from the scene
  clear() {
    this.holograms.forEach((h) => {
      this.scene.remove(h.group);
      h.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    });
    this.holograms = [];
  }

  // Add a hologram definition to the scene
  // def: { id, tileCol, tileRow, type, color, label, data }
  add(def) {
    const group = new THREE.Group();
    const color = new THREE.Color(def.color || "#7fff6a");
    const mesh = this._buildMesh(def.type, color);

    group.add(mesh);

    // Glow sphere underneath
    const glowGeo = new THREE.SphereGeometry(0.6, 8, 8);
    const glowMat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.08,
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.position.y = -0.5;
    group.add(glow);

    // Position in 3D space — will be updated each frame to match tile + cam offset
    group.userData = { tileCol: def.tileCol, tileRow: def.tileRow };

    this.scene.add(group);

    this.holograms.push({
      id: def.id,
      group,
      mesh,
      glow,
      color,
      def,
      // Animation state
      baseY: 1.2,
      phase: Math.random() * Math.PI * 2,
      near: false,
      active: false,
    });

    return this.holograms[this.holograms.length - 1];
  }

  _buildMesh(type, color) {
    const mat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.85,
      wireframe: false,
    });

    // Add a wireframe overlay for hologram feel
    let geo;
    switch (type) {
      case "badge":
        geo = new THREE.CylinderGeometry(0.8, 0.8, 0.25, 6);
        break;
      case "monitor":
        geo = new THREE.BoxGeometry(1.4, 1.0, 0.15);
        break;
      case "book":
        geo = new THREE.BoxGeometry(1.0, 1.3, 0.25);
        break;
      case "dumbbell": {
        // Composite: two spheres + cylinder
        const group = new THREE.Group();
        const barGeo = new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8);
        const platGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 12);
        const barMesh = new THREE.Mesh(barGeo, mat.clone());
        barMesh.rotation.z = Math.PI / 2;
        const p1 = new THREE.Mesh(platGeo, mat.clone());
        p1.position.x = -0.65;
        p1.rotation.z = Math.PI / 2;
        const p2 = new THREE.Mesh(platGeo, mat.clone());
        p2.position.x = 0.65;
        p2.rotation.z = Math.PI / 2;
        group.add(barMesh, p1, p2);
        return group;
      }
      case "flask": {
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const t = i / 9;
          const r = t < 0.3 ? 0.2 : 0.2 + (t - 0.3) * 1.0;
          pts.push(new THREE.Vector2(r, t * 1.4 - 0.7));
        }
        geo = new THREE.LatheGeometry(pts, 12);
        break;
      }
      case "tv": {
        const group = new THREE.Group();
        const bodyGeo = new THREE.BoxGeometry(1.4, 1.1, 0.4);
        const screenGeo = new THREE.BoxGeometry(1.1, 0.85, 0.05);
        const body = new THREE.Mesh(bodyGeo, mat.clone());
        const screen = new THREE.Mesh(
          screenGeo,
          new THREE.MeshStandardMaterial({
            color: new THREE.Color(0x001122),
            emissive: color,
            emissiveIntensity: 0.15,
          }),
        );
        screen.position.z = 0.22;
        group.add(body, screen);
        return group;
      }
      case "lotus": {
        // Simple icosahedron as stand-in; Blender asset can replace later
        geo = new THREE.IcosahedronGeometry(0.8, 1);
        break;
      }
      case "building":
      default:
        geo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    }

    const mesh = new THREE.Mesh(geo, mat);

    // Wireframe overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wire = new THREE.Mesh(geo.clone(), wireMat);
    wire.scale.setScalar(1.01);

    const group = new THREE.Group();
    group.add(mesh, wire);
    return group;
  }

  // Find hologram nearest to sprite tile position, return it if within range
  getNearestHologram(spriteTileCol, spriteTileRow) {
    let nearest = null;
    let minDist = Infinity;

    this.holograms.forEach((h) => {
      const dc = h.def.tileCol - spriteTileCol;
      const dr = h.def.tileRow - spriteTileRow;
      const dist = Math.sqrt(dc * dc + dr * dr);
      if (dist < PROXIMITY_TILES && dist < minDist) {
        minDist = dist;
        nearest = h;
      }
      h.near = dist < PROXIMITY_TILES;
    });

    return nearest;
  }

  // Update camera + hologram positions to match world scroll
  // worldCanvas is the 2D canvas so we can match viewport
  update(dt, camX, camY, viewW, viewH) {
    this.time += dt;

    // Place each hologram so it floats above its pad on the 2D canvas:
    // take the pad's screen pixel, cast a ray from the 3D camera through it,
    // and put the hologram where that ray meets the floor plane (y = 0).
    // Scale by world-units-per-pixel at that depth so a hologram is about one
    // tile wide whatever the viewport size (0.8 leaves a margin to the next pad).
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));

    this.holograms.forEach((h) => {
      const sx = h.def.tileCol * TILE_SIZE + TILE_SIZE / 2 - camX;
      const sy = h.def.tileRow * TILE_SIZE + TILE_SIZE / 2 - camY;
      _ndc.set((sx / viewW) * 2 - 1, -(sy / viewH) * 2 + 1);
      _raycaster.setFromCamera(_ndc, this.camera);
      if (!_raycaster.ray.intersectPlane(_floor, _hit)) {
        h.group.visible = false;
        return;
      }
      h.group.visible = true;
      const unitsPerPx = (2 * _hit.distanceTo(this.camera.position) * tanHalfFov) / viewH;
      const scale = 0.8 * TILE_SIZE * unitsPerPx;

      // Bob animation
      const bob = Math.sin(this.time * 1.2 + h.phase) * 0.18;
      const targetY = h.baseY + bob + (h.near ? 0.15 : 0);

      h.group.scale.setScalar(scale);
      h.group.position.set(_hit.x, targetY * scale, _hit.z);

      // Rotation
      if (h.mesh instanceof THREE.Group) {
        h.mesh.rotation.y += dt * 0.5;
      } else if (h.mesh) {
        h.mesh.rotation.y += dt * 0.5;
      }
      h.group.rotation.y += dt * 0.3;

      // Glow pulse near
      const glowIntensity = h.near ? 0.12 + 0.06 * Math.sin(this.time * 3) : 0.06;
      if (h.glow) h.glow.material.opacity = glowIntensity;
    });

    // Point light color matches current accent
    this.renderer.render(this.scene, this.camera);
  }

  setLightColor(hexColor) {
    this.pointLight.color.set(hexColor);
  }
}
