// ============================================
// lab.js — The Computer Lab (Floor 1: ML/AI)
// ============================================

import { T } from "../engine/world.js";

const W = T.WALL,
  F = T.FLOOR,
  D = T.DOOR,
  H = T.HOLO,
  K = T.DESK;

export const labDef = {
  name: "COMPUTER LAB",
  accentColor: "#4fa8ff",
  spawnCol: 10,
  spawnRow: 12,

  map: [
    [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, K, H, F, F, K, H, F, F, K, H, F, F, K, H, F, F, F, W], // workstations row 1
    [W, F, K, F, F, F, K, F, F, F, K, F, F, F, K, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, K, H, F, F, K, H, F, F, K, H, F, F, F, F, F, F, F, W], // workstations row 2
    [W, F, K, F, F, F, K, F, F, F, K, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, H, F, F, W], // floor directory hologram
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, D, F, F, F, F, F, F, F, F, W], // exit to lobby
    [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
  ],

  meta: {
    "10,13": { type: "door", dest: "lobby", color: "#5ab4ff", label: "LOBBY" },

    // Row 1 workstations (ML/AI projects)
    "3,2": {
      type: "hologram",
      id: "proj-cv-swim",
      holoType: "monitor",
      color: "#4fa8ff",
      label: "CV Swim",
    },
    "7,2": {
      type: "hologram",
      id: "proj-obj-det",
      holoType: "monitor",
      color: "#4fa8ff",
      label: "Obj Det",
    },
    "11,2": {
      type: "hologram",
      id: "proj-rag",
      holoType: "monitor",
      color: "#7fff6a",
      label: "RAG",
    },
    "15,2": {
      type: "hologram",
      id: "proj-forecaster",
      holoType: "monitor",
      color: "#7fff6a",
      label: "Forecast",
    },

    // Row 2 workstations (Systems/Web)
    "3,6": {
      type: "hologram",
      id: "proj-distrib",
      holoType: "monitor",
      color: "#4fa8ff",
      label: "Distrib",
    },
    "7,6": {
      type: "hologram",
      id: "proj-gpu",
      holoType: "monitor",
      color: "#4fa8ff",
      label: "GPU",
    },
    "11,6": {
      type: "hologram",
      id: "proj-web",
      holoType: "monitor",
      color: "#7fff6a",
      label: "Web",
    },

    // Floor directory
    "16,10": {
      type: "hologram",
      id: "lab-directory",
      holoType: "building",
      color: "#4fa8ff",
      label: "Floor Dir",
    },
  },

  holograms: [
    {
      id: "proj-cv-swim",
      tileCol: 3,
      tileRow: 2,
      type: "monitor",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB · ML / AI",
          title: "Computer Vision for Swimming",
          subtitle: "Jan 2022 – May 2022",
          body: `
          <p>Built a computer vision system for analyzing swimming technique. Developed a supervised
          learning model to determine the biomechanical efficiency of a swimmer performing freestyle,
          using pose estimation and motion analysis.</p>
          <p>Produced a 12-week development blog documenting the full research and build process.</p>
        `,
          links: [
            {
              label: "View Project",
              url: "https://docs.google.com/presentation/d/1txKxix6OIB2m5izLp71KPErf4TcuT7JViL3AIyrwne8/edit?usp=sharing",
            },
          ],
          tags: ["Python", "OpenCV", "MediaPipe", "Pose Estimation", "Supervised Learning"],
        },
      ],
    },
    {
      id: "proj-obj-det",
      tileCol: 7,
      tileRow: 2,
      type: "monitor",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB · ML / AI",
          title: "Object Detection for the Visually Impaired",
          subtitle: "May 2021 – Aug 2021",
          body: `
          <p>Built a wearable device providing the visually impaired with real-time awareness of
          their surroundings. Used ultrasonic sensors mounted on an Arduino to detect obstacles
          and relay auditory feedback to the user.</p>
          <p>Mounted on a lightweight nose-worn frame, the system is compact, cost-effective,
          and designed to complement traditional cane navigation.</p>
        `,
          links: [{ label: "GitHub", url: "https://github.com/bodlasahith/object-detection" }],
          tags: ["C++", "Arduino", "Ultrasonic Sensors", "Embedded Systems"],
        },
      ],
    },
    {
      id: "proj-rag",
      tileCol: 11,
      tileRow: 2,
      type: "monitor",
      color: "#7fff6a",
      items: [
        {
          roomLabel: "COMPUTER LAB · ML / AI",
          title: "RAG System",
          subtitle: "Add your RAG project details here",
          body: `<p>Add your RAG / LLM project description here.</p>`,
          tags: ["Python", "LLM", "RAG", "Vector DB"],
        },
      ],
    },
    {
      id: "proj-forecaster",
      tileCol: 15,
      tileRow: 2,
      type: "monitor",
      color: "#7fff6a",
      items: [
        {
          roomLabel: "COMPUTER LAB · ML / AI",
          title: "Demand Forecaster",
          subtitle: "Supply chain ML project",
          body: `<p>Add your demand forecasting project details here.</p>`,
          tags: ["Python", "PySpark", "Time Series", "AWS"],
        },
      ],
    },
    {
      id: "proj-distrib",
      tileCol: 3,
      tileRow: 6,
      type: "monitor",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB · SYSTEMS",
          title: "Distributed Systems Project",
          subtitle: "Add your systems project details here",
          body: `<p>Distributed systems project — update with your actual details.</p>`,
          tags: ["Go", "Distributed Systems", "Consensus"],
        },
      ],
    },
    {
      id: "proj-gpu",
      tileCol: 7,
      tileRow: 6,
      type: "monitor",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB · SYSTEMS",
          title: "GPU / Parallel Computing",
          subtitle: "CUDA parallel programming project",
          body: `<p>GPU compute project — update with your actual details.</p>`,
          tags: ["CUDA", "C++", "Parallel Programming", "Nsight"],
        },
      ],
    },
    {
      id: "proj-web",
      tileCol: 11,
      tileRow: 6,
      type: "monitor",
      color: "#7fff6a",
      items: [
        {
          roomLabel: "COMPUTER LAB · WEB",
          title: "Web Project",
          subtitle: "Add your web project details here",
          body: `<p>Web / full-stack project — update with your actual details.</p>`,
          tags: ["React", "Next.js", "Node.js"],
        },
      ],
    },
    {
      id: "lab-directory",
      tileCol: 16,
      tileRow: 10,
      type: "building",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB",
          title: "Floor Directory",
          subtitle: "Navigate between project categories",
          body: `
          <p><strong style="color:var(--room-lab)">Ground Floor</strong> — ML / AI Projects (current)</p>
          <p style="margin-top:8px;opacity:0.5">Floor 2 — Systems & Infrastructure (coming soon)</p>
          <p style="margin-top:8px;opacity:0.5">Floor 3 — Web & Full-stack (coming soon)</p>
          <p style="margin-top:8px;opacity:0.5">Basement — Hardware & Embedded (coming soon)</p>
        `,
          tags: ["ML/AI", "Systems", "Web", "Hardware"],
        },
      ],
    },
  ],
};
