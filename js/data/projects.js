// ============================================
// projects.js — Computer Lab project content
// One entry per workstation monitor. `floor` picks which Lab floor it sits
// on (see FLOORS in rooms/lab.js); `items` are the panel pages.
// ============================================

export const PROJECTS = {
  "proj-cv-swim": {
    label: "CV Swim",
    floor: "ml",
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
  "proj-obj-det": {
    label: "Obj Det",
    floor: "hw",
    color: "#4fa8ff",
    items: [
      {
        roomLabel: "COMPUTER LAB · HARDWARE",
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
  "proj-rag": {
    label: "RAG",
    floor: "ml",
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
  "proj-forecaster": {
    label: "Faithful",
    floor: "ml",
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
  "proj-distrib": {
    label: "Distrib",
    floor: "systems",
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
  "proj-gpu": {
    label: "Aether",
    floor: "systems",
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
  "proj-web": {
    label: "Web",
    floor: "web",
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
  "proj-pitch-penguin": {
    label: "Pitch Penguin",
    floor: "web",
    color: "#7fff6a",
    items: [
      {
        roomLabel: "COMPUTER LAB · WEB",
        title: "Pitch Penguin",
        subtitle: "Browser party game · 3–14 players",
        body: `
        <p>A browser party game where friends pitch ridiculous startups under silly constraints,
        and a rotating "Penguin" judge decides who gets funded. No accounts, no installs: everyone
        plays on their own phone or laptop.</p>
        <p>The server owns the game state and broadcasts a full room snapshot over Socket.IO after
        every change, so no client can drift out of sync. A solo mode fills the table with bots at
        three difficulty levels.</p>
      `,
        links: [
          { label: "Play", url: "https://pitch-penguin.vercel.app/" },
          { label: "GitHub", url: "https://github.com/bodlasahith/pitch-penguin" },
        ],
        tags: ["React", "TypeScript", "Fastify", "Socket.IO"],
      },
    ],
  },
};
