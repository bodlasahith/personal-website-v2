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
      label: "Faithful",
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
      label: "Aether",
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
      label: "CV Swim",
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
      label: "Obj Det",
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
      label: "RAG",
      tileCol: 11,
      tileRow: 2,
      type: "monitor",
      color: "#7fff6a",
      items: [
        {
          roomLabel: "COMPUTER LAB · ML / AI",
          title: "SimProBot",
          subtitle: "Aug 2024 – present",
          body: `
          <p>A retrieval-augmented assistant that learns from UIUC class content and gives students
          descriptions and summaries of each course, so they can understand what a class covers
          before and while taking it.</p>
          <p>Built with LangChain, OpenAI and LLaMA over a Pinecone vector database, served
          through AWS SageMaker on a Streamlit site.</p>
        `,
          links: [
            {
              label: "Demo",
              url: "https://drive.google.com/file/d/1DRQ5ICJMEHwldMpMDZtw4U3LTM6RCScD/view?usp=sharing",
            },
          ],
          tags: ["Python", "LangChain", "LLaMA", "Pinecone", "AWS SageMaker", "Streamlit"],
        },
      ],
    },
    {
      id: "proj-forecaster",
      label: "Faithful",
      tileCol: 15,
      tileRow: 2,
      type: "monitor",
      color: "#7fff6a",
      items: [
        {
          roomLabel: "COMPUTER LAB · ML / AI",
          title: "AI Faithfulness Classification Model",
          subtitle: "Aug 2025 – Dec 2025",
          body: `
          <p>An evaluation model that classifies whether AI-generated answers in question-answering
          tasks are faithful or unfaithful, trained on human-annotated responses.</p>
          <p>Uses NLP techniques and transformer-based architectures, aimed at making AI outputs
          easier to check and trust.</p>
        `,
          links: [{ label: "GitHub", url: "https://github.com/bodlasahith/Faithfulness-Classification-Model" }],
          tags: ["Python", "Transformers", "NLP", "LLM Evaluation"],
        },
      ],
    },
    {
      id: "proj-distrib",
      label: "Distrib",
      tileCol: 3,
      tileRow: 6,
      type: "monitor",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB · SYSTEMS",
          title: "Asynchronous Distributed System",
          subtitle: "Aug 2024 – Dec 2024",
          body: `
          <p>A distributed system across 10 VMs that runs many tasks concurrently on a network of
          machines. A SWIM-based membership layer distributes tasks to worker nodes, collects
          results, and detects and reboots machines that fail.</p>
          <p>Includes a MapReduce-like task framework and a simulated Apache Spark-style stream
          processing algorithm, built around fault tolerance and efficient task distribution.</p>
        `,
          tags: ["Distributed Systems", "SWIM", "MapReduce", "Stream Processing", "Fault Tolerance"],
        },
      ],
    },
    {
      id: "proj-gpu",
      label: "Aether",
      tileCol: 7,
      tileRow: 6,
      type: "monitor",
      color: "#4fa8ff",
      items: [
        {
          roomLabel: "COMPUTER LAB · SYSTEMS",
          title: "Aether: P2P Cloud Gaming",
          subtitle: "Feb 2025 – Aug 2025 · with Rishabh Ranganathan",
          body: `
          <p>A decentralized peer-to-peer cloud gaming platform that pools idle resources from user
          devices into dynamic compute clusters, instead of renting centralized datacenter GPUs.</p>
          <p>The host encodes frames and streams them to the client over UDP, with a resource monitor
          and a signaling server alongside.</p>
        `,
          links: [
            { label: "GitHub", url: "https://github.com/bodlasahith/aether-cloud-gaming" },
            {
              label: "Paper",
              url: "https://docs.google.com/document/d/1r1wTMsmd-yngolnqWBeQ2MqI5f-bZApWB4CpKT8ommM/edit?usp=sharing",
            },
          ],
          tags: ["C++", "UDP Streaming", "H.264", "Python", "P2P"],
        },
      ],
    },
    {
      id: "proj-web",
      label: "Web",
      tileCol: 11,
      tileRow: 6,
      type: "monitor",
      color: "#7fff6a",
      items: [
        {
          roomLabel: "COMPUTER LAB · WEB",
          title: "Music Poster Generator",
          subtitle: "Jul 2024 – Aug 2024",
          body: `
          <p>Turns albums, artists and tracks into personalized posters using the Spotify API:
          tracklist posters, album grids, and compilations of your top music.</p>
          <p>React frontend, Express backend and MongoDB.</p>
        `,
          links: [
            { label: "Live", url: "https://music-posters.vercel.app" },
            { label: "GitHub", url: "https://github.com/bodlasahith/music-posters" },
          ],
          tags: ["React", "Express", "MongoDB", "Spotify API"],
        },
      ],
    },
    {
      id: "lab-directory",
      label: "Floor Dir",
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
