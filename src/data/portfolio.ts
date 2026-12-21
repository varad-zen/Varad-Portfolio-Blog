export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  meta: string;
  badge: string;
  description: string;
  scrubberLabel: string;
  scrubberTime: string;
  chapters: { time: string; label: string; active?: boolean }[];
  stackLabel: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface RoadmapPhase {
  code: string;
  shortLabel: string;
  status: "active" | "upcoming" | "completed";
  title: string;
  focus: string;
  description: string;
  topics: string[];
  deliverables: string[];
}

export const PORTFOLIO_CONFIG = {
  brand: {
    name: "Varad",
    adminOsStamp: "STUDIO // ADMIN",
    roleStamp: "ENGINEERING STUDENT & FILMMAKER",
    deptStamp: "DEPT: CODE & FILMMAKING",
    heroTitleTop: "Building software,",
    heroTitleEmphasis: "filming",
    heroTitleEnd: "the journey.",
    heroLead:
      "I'm Varad—first-year engineering student at KJSCE learning full-stack web development, AI/ML in Python, and filmmaking, while documenting every day of the craft in public.",
    heroDiagramTitle: "Portfolio & Daily Studio Log",
    heroDiagramMeta: "PHASE 01 · WEB FOUNDATIONS",
    heroPills: [
      "HTML / CSS / JS",
      "React & Next.js",
      "TypeScript",
      "Python & AI/ML",
      "Supabase",
      "Filmmaking",
    ],
    footerBio:
      "First-year engineering student at KJSCE building indie software, progressing from web fundamentals to Python AI/ML, and documenting the entire journey through code and filmmaking.",
    availabilityStamp: "OPEN FOR INDIE COLLABS & CREATIVE PROJECTS",
  },
  skills: {
    code: [
      "HTML, CSS & JavaScript",
      "React & Next.js",
      "TypeScript & Tailwind",
      "Python & FastAPI",
      "Flutter & Dart",
      "Supabase & SQL",
    ],
    video: [
      "Filmmaking",
      "Storyboarding & Pacing",
      "Color Grading",
      "Sound Design",
    ],
  },
  links: {
    email: "varad@example.com",
    github: "https://github.com/varad-zen",
    githubLabel: "github.com/varad-zen",
    youtube: "https://youtube.com/@your-youtube-handle",
    youtubeLabel: "youtube.com/@your-youtube-handle",
    linkedin: "https://linkedin.com/in/your-linkedin-handle",
    linkedinLabel: "linkedin.com/in/your-linkedin-handle",
  },
  progress: {
    heading: "Documenting the craft in public",
    currentPhase: 1,
    totalPhases: 5,
    phases: [
      {
        code: "PHASE 01",
        shortLabel: "HTML / CSS / JS",
        status: "active",
        title: "Web Foundations",
        focus: "HTML · CSS · JAVASCRIPT",
        description:
          "Mastering semantic HTML, responsive CSS architecture, and core JavaScript fundamentals—DOM manipulation, async flows, and clean browser engineering from first principles.",
        topics: [
          "Semantic HTML5",
          "CSS Grid & Flexbox",
          "Responsive Design",
          "ES6+ JavaScript",
          "DOM & Events",
          "Async / Fetch APIs",
        ],
        deliverables: [
          "Responsive multi-section interfaces built without frameworks",
          "Interactive DOM tooling & state-driven vanilla JS apps",
          "Daily progress logs & filmmaking breakdowns of every build",
        ],
      },
      {
        code: "PHASE 02",
        shortLabel: "React & Next.js",
        status: "upcoming",
        title: "React & Next.js",
        focus: "REACT · NEXT.JS · TYPESCRIPT",
        description:
          "Building modular UI systems with React hooks and component architecture, then shipping production full-stack applications with Next.js App Router, Server Components, and TypeScript.",
        topics: [
          "React Hooks & State",
          "Component Patterns",
          "Next.js App Router",
          "Server Components",
          "TypeScript",
          "Tailwind CSS",
        ],
        deliverables: [
          "Reusable component libraries with clean TypeScript contracts",
          "Full-stack Next.js apps with SSR, routing & server actions",
          "Smooth cursor-reactive & motion-engineered interfaces",
        ],
      },
      {
        code: "PHASE 03",
        shortLabel: "Full-Stack Path",
        status: "upcoming",
        title: "Full-Stack Systems",
        focus: "APIS · DATABASES · AUTH · DEPLOYMENT",
        description:
          "Completing the full-stack engineering path—bridging frontend and backend with RESTful APIs, relational database design, authentication, automated testing, and reliable cloud deployments.",
        topics: [
          "REST & API Design",
          "Node & Express",
          "PostgreSQL & SQL",
          "Auth & Security (RLS)",
          "Testing & Debugging",
          "CI/CD & Cloud Deploys",
        ],
        deliverables: [
          "End-to-end authenticated web apps backed by Postgres",
          "Clean database schemas, migrations & Row Level Security",
          "Production-deployed indie software with real users",
        ],
      },
      {
        code: "PHASE 04",
        shortLabel: "Python & ML",
        status: "upcoming",
        title: "Python & ML Foundations",
        focus: "PYTHON · NUMPY · PANDAS · SCIKIT-LEARN",
        description:
          "Transitioning into AI & Machine Learning using Python—building strong intuition in data manipulation, visualization, probability, linear algebra, and classical machine learning models.",
        topics: [
          "Python for Data",
          "NumPy & Pandas",
          "Data Cleaning & EDA",
          "Linear Algebra Basics",
          "scikit-learn",
          "Model Evaluation",
        ],
        deliverables: [
          "Reproducible data analysis & visualization notebooks",
          "Supervised & unsupervised ML pipelines in scikit-learn",
          "Python FastAPI services wrapping trained ML models",
        ],
      },
      {
        code: "PHASE 05",
        shortLabel: "Deep AI / ML",
        status: "upcoming",
        title: "Deep Learning & Applied AI",
        focus: "PYTORCH · NEURAL NETS · LLMS",
        description:
          "Going deep into modern AI & Machine Learning with Python—implementing neural networks in PyTorch, understanding transformer architectures, and shipping applied AI-powered software.",
        topics: [
          "PyTorch",
          "Neural Networks",
          "CNNs & Computer Vision",
          "Transformers & LLMs",
          "Fine-Tuning & RAG",
          "AI Product Engineering",
        ],
        deliverables: [
          "Custom neural network architectures trained in PyTorch",
          "Applied AI workflows combining Python ML & Next.js UIs",
          "Documented filmmaking case studies of flagship AI builds",
        ],
      },
    ] as RoadmapPhase[],
  },
  projects: [
    {
      id: "studio-log",
      index: "01",
      title: "Portfolio & Daily Studio Log",
      meta: "NEXT.JS · SUPABASE · CODEMIRROR 6",
      badge: "SYSTEM // LIVE · RLS LOCKED",
      description:
        "Dual-surface portfolio and daily vlog archive pairing an archival editorial public site with a locked 16:9 Markdown workstation and VS Code-style autocomplete.",
      scrubberLabel: "ARCHITECTURE PIPELINE",
      scrubberTime: "03 / 03 LIVE",
      chapters: [
        { time: "01", label: "Editorial Paper" },
        { time: "02", label: "Admin Console", active: true },
        { time: "03", label: "Supabase RLS" },
      ],
      stackLabel: "NEXT.JS · TYPESCRIPT · TAILWIND · SUPABASE",
      ctaLabel: "Open admin terminal",
      ctaUrl: "/admin",
    },
    {
      id: "fastapi-pulse",
      index: "02",
      title: "PulseAPI — Async Study Tracker",
      meta: "PYTHON · FASTAPI · POSTGRES",
      badge: "BACKEND // 14MS P95 · REST",
      description:
        "FastAPI microservice built to log KJSCE engineering study blocks, track daily coding streaks, and emit weekly telemetry snapshots for filmmaking overlays.",
      scrubberLabel: "ENDPOINT TIMELINE",
      scrubberTime: "00:42 / 01:15",
      chapters: [
        { time: "00:00", label: "FastAPI Schema" },
        { time: "00:28", label: "Async Queries", active: true },
        { time: "00:55", label: "JSON Export" },
      ],
      stackLabel: "PYTHON · FASTAPI · PYDANTIC · SUPABASE",
      ctaLabel: "View repository",
      ctaUrl: "https://github.com/varad-zen",
    },
    {
      id: "flutter-pocket-notes",
      index: "03",
      title: "FieldCut — Pocket Shot List",
      meta: "FLUTTER · DART · LOCAL-FIRST",
      badge: "MOBILE // 60 FPS · FLUTTER",
      description:
        "Lightweight Flutter companion app for jotting down B-roll angles, scene notes, and framing ideas on campus before hitting record.",
      scrubberLabel: "SHOOT WORKFLOW",
      scrubberTime: "01:05 / 02:10",
      chapters: [
        { time: "00:00", label: "Scene Capture" },
        { time: "00:40", label: "Shot Checklist", active: true },
        { time: "01:30", label: "Export Notes" },
      ],
      stackLabel: "FLUTTER · DART · SUPABASE",
      ctaLabel: "View repository",
      ctaUrl: "https://github.com/varad-zen",
    },
    {
      id: "kjsce-reel-01",
      index: "04",
      title: "Build-in-Public Film — Cut 01",
      meta: "FILMMAKING · 01:12 · DEVLOG",
      badge: "FILM // 01:12 · STUDIO CUT",
      description:
        "Seventy-two seconds of rhythm-matched coding timelapses, kinetic captions, and desk sound design documenting the start of my engineering & filmmaking journey.",
      scrubberLabel: "TIMELINE SCRUBBER",
      scrubberTime: "00:26 / 01:12",
      chapters: [
        { time: "00:00", label: "Intro Hook" },
        { time: "00:18", label: "Rhythm Cut", active: true },
        { time: "00:52", label: "Color Pass" },
      ],
      stackLabel: "FILMMAKING · SOUND DESIGN · COLOR",
      ctaLabel: "Watch on YouTube",
      ctaUrl: "https://youtube.com/@your-youtube-handle",
    },
  ] as ProjectItem[],
};
