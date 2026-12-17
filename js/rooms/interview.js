// ============================================
// interview.js — The Interview Room
// ============================================

import { T } from "../engine/world.js";

const W = T.WALL,
  F = T.FLOOR,
  D = T.DOOR,
  H = T.HOLO,
  K = T.DESK;

export const interviewDef = {
  name: "INTERVIEW ROOM",
  accentColor: "#7fff6a",
  spawnCol: 10,
  spawnRow: 12,

  map: [
    [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, H, F, F, F, F, H, F, F, F, F, H, F, F, F, F, H, F, W], // experience holograms
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, K, K, K, K, K, K, K, K, K, K, K, K, K, K, F, F, W], // conference table
    [W, F, F, K, F, F, F, F, F, F, F, F, F, F, F, F, K, F, F, W],
    [W, F, F, K, F, F, F, F, F, F, F, F, F, F, F, F, K, F, F, W],
    [W, F, F, K, K, K, K, K, K, K, K, K, K, K, K, K, K, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, H, F, F, F, F, F, F, F, F, F, W], // skills hologram
    [W, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, F, W],
    [W, F, F, F, F, F, F, F, F, F, D, F, F, F, F, F, F, F, F, W], // door back to lobby
    [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
  ],

  meta: {
    "10,13": { type: "door", dest: "lobby", color: "#5ab4ff", label: "LOBBY" },

    "2,3": {
      type: "hologram",
      id: "exp-amazon",
      holoType: "badge",
      color: "#7fff6a",
      label: "Amazon",
    },
    "7,3": { type: "hologram", id: "exp-uiuc", holoType: "badge", color: "#4fa8ff", label: "UIUC" },
    "12,3": {
      type: "hologram",
      id: "exp-intern1",
      holoType: "badge",
      color: "#7fff6a",
      label: "AMZN Intern",
    },
    "17,3": {
      type: "hologram",
      id: "exp-intern2",
      holoType: "badge",
      color: "#4fa8ff",
      label: "Gen Intern",
    },
    "9,11": {
      type: "hologram",
      id: "exp-skills",
      holoType: "badge",
      color: "#7fff6a",
      label: "Skills",
    },
  },

  holograms: [
    {
      id: "exp-amazon",
      tileCol: 2,
      tileRow: 3,
      type: "badge",
      color: "#7fff6a",
      label: "Amazon",
      items: [
        {
          roomLabel: "INTERVIEW ROOM",
          title: "Amazon — Software Development Engineer",
          subtitle: "Supply Chain ML · Seattle, WA · 2025–Present",
          body: `
          <p>Building ML-based demand forecasting systems for Amazon's supply chain operations.
          Working within a cross-functional team on models that directly influence inventory
          and logistics decisions at scale.</p>
          <p>Focus areas include model training pipelines, feature engineering on large-scale
          transactional data, and integrating forecasts into downstream planning systems.</p>
        `,
          links: [],
          tags: ["Python", "PySpark", "AWS SageMaker", "SQL", "ML Infrastructure"],
        },
      ],
    },
    {
      id: "exp-uiuc",
      tileCol: 7,
      tileRow: 3,
      type: "badge",
      color: "#4fa8ff",
      label: "UIUC",
      items: [
        {
          roomLabel: "INTERVIEW ROOM",
          title: "University of Illinois Urbana-Champaign",
          subtitle: "BS + MCS in Computer Science · Minor in Economics · 2021–2025",
          body: `
          <p>Combined BS/MCS program in Computer Science with a focus on machine learning,
          distributed systems, and systems programming.</p>
          <p>Relevant coursework spans applied ML, data mining, distributed systems,
          parallel programming, computer security, database systems, and game development.</p>
        `,
          tags: ["CS + MCS", "UIUC", "ML", "Systems", "Economics Minor"],
        },
      ],
    },
    {
      id: "exp-intern1",
      tileCol: 12,
      tileRow: 3,
      type: "badge",
      color: "#7fff6a",
      label: "AMZN Intern",
      items: [
        {
          roomLabel: "INTERVIEW ROOM",
          title: "Amazon — Software Development Engineer Intern",
          subtitle: "Buy with Prime · May 2025 – Aug 2025",
          body: `
          <p>Built an internal web tool for Buy with Prime's on-call engineers to speed up root
          cause analysis of system failures and operational alerts. It aggregates real-time order
          and return data from multiple AWS services and internal APIs into a cross-service timeline.</p>
          <p>Vue.js frontend with a Lambda backend (Java, CDK in TypeScript). Also worked on a GenAI
          timeline summarizer on Amazon's internal MCP architecture that highlights anomalies and
          critical severities.</p>
        `,
          tags: ["Vue.js", "AWS Lambda", "Java", "TypeScript", "CDK", "GenAI"],
        },
      ],
    },
    {
      id: "exp-intern2",
      tileCol: 17,
      tileRow: 3,
      type: "badge",
      color: "#4fa8ff",
      label: "Gen Intern",
      items: [
        {
          roomLabel: "INTERVIEW ROOM",
          title: "Gen Digital — Software Engineer Intern",
          subtitle: "Email privacy & security · Jun 2024 – Aug 2024",
          body: `
          <p>Worked on a system that removes email trackers from users' alias emails and gives
          AI-driven feedback on the risk or scam level of incoming mail, to protect users from
          phishing and other email-based threats.</p>
          <p>Built with a cross-functional team in TypeScript, tested with Jest, with infrastructure
          on AWS via Terraform.</p>
        `,
          tags: ["TypeScript", "Jest", "Terraform", "AWS", "HTML/CSS"],
        },
      ],
    },
    {
      id: "exp-skills",
      tileCol: 9,
      tileRow: 11,
      type: "badge",
      color: "#7fff6a",
      label: "Skills",
      items: [
        {
          roomLabel: "INTERVIEW ROOM",
          title: "Programming Languages",
          subtitle: "Fluent → Proficient → Familiar",
          body: `
            <p><strong style="color:var(--room-interview)">Fluent</strong><br>
            Python · JavaScript · TypeScript · SQL · C++</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.6)">Proficient</strong><br>
            Java · Go · Terraform · Haskell · HTML/CSS</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.35)">Familiar</strong><br>
            Swift · CUDA · x86 Assembly · Verilog · MIPS</p>
          `,
          tags: ["Languages"],
        },
        {
          roomLabel: "INTERVIEW ROOM",
          title: "ML & AI Stack",
          subtitle: "Tools I use to build models",
          body: `
            <p><strong style="color:var(--room-interview)">Fluent</strong><br>
            PyTorch · Pandas · NumPy · Scikit-learn · AWS SageMaker</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.6)">Proficient</strong><br>
            TensorFlow · HuggingFace · OpenCV · MediaPipe · Stable Diffusion</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.35)">Familiar</strong><br>
            Transformers · BeautifulSoup · Selenium · Scipy</p>
          `,
          tags: ["ML / AI"],
        },
        {
          roomLabel: "INTERVIEW ROOM",
          title: "Infrastructure & Tools",
          subtitle: "Systems I build and operate on",
          body: `
            <p><strong style="color:var(--room-interview)">Fluent</strong><br>
            Git · Docker · AWS · Firebase · PostgreSQL · MongoDB</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.6)">Proficient</strong><br>
            GCP · Terraform · PySpark · Neo4j · Prisma · Vercel</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.35)">Familiar</strong><br>
            Kubernetes · Nsight Compute · TeamCity · Sumo Logic</p>
          `,
          tags: ["Infrastructure"],
        },
        {
          roomLabel: "INTERVIEW ROOM",
          title: "Frontend & Full-stack",
          subtitle: "What I build interfaces with",
          body: `
            <p><strong style="color:var(--room-interview)">Proficient</strong><br>
            React · Next.js · Three.js · TailwindCSS · Vue.js</p>
            <p style="margin-top:10px"><strong style="color:rgba(127,255,106,0.6)">Familiar</strong><br>
            React Native · Electron · NestJS · Express · Streamlit</p>
          `,
          tags: ["Frontend"],
        },
      ],
    },
  ],
};
