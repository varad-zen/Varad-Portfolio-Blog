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
      id: "portfolio-website",
      index: "01",
      title: "Personal Portfolio & Vlog Website",
      meta: "NEXT.JS · TYPESCRIPT · SUPABASE",
      badge: "WEB APP // LIVE",
      description:
        "This website—a full-stack portfolio and daily learning journal built with Next.js, Tailwind CSS, and Supabase. Includes role-locked admin authentication, a live Markdown editor with autocomplete, and cloud image uploads.",
      scrubberLabel: "KEY FEATURES",
      scrubberTime: "03 / 03 BUILT",
      chapters: [
        { time: "01", label: "Public Portfolio" },
        { time: "02", label: "Admin Editor", active: true },
        { time: "03", label: "Supabase Auth & DB" },
      ],
      stackLabel: "NEXT.JS · TYPESCRIPT · TAILWIND · SUPABASE",
      ctaLabel: "Open admin terminal",
      ctaUrl: "/admin",
    },
    {
      id: "kjsce-skream-reel",
      index: "02",
      title: "KJSCE Skream — Event Reel",
      meta: "FILMMAKING · EVENT REEL · KJSCE",
      badge: "FILM // REEL",
      description:
        "High-energy filmmaking reel capturing the atmosphere, matches, and crowd moments from KJSCE Skream—edited for fast pacing, clean transitions, color grading, and music-synced cuts.",
      scrubberLabel: "EDIT BREAKDOWN",
      scrubberTime: "REEL CUT",
      chapters: [
        { time: "00:00", label: "Opening Hook" },
        { time: "00:20", label: "Action Montage", active: true },
        { time: "00:45", label: "Crowd & Finale" },
      ],
      stackLabel: "FILMMAKING · EDITING · COLOR · SOUND",
      ctaLabel: "Watch reel",
      ctaUrl: "https://youtube.com/@your-youtube-handle",
    },
    {
      id: "instagram-clone",
      index: "03",
      title: "Instagram Clone",
      meta: "WEB DEV · FULL-STACK · PLACEHOLDER",
      badge: "CODING // IN PROGRESS",
      description:
        "A social photo-sharing web application featuring user profiles, image posts, likes, comments, and a responsive feed layout. Built to practice full-stack CRUD workflows and clean UI architecture.",
      scrubberLabel: "CORE MODULES",
      scrubberTime: "03 FEATURES",
      chapters: [
        { time: "01", label: "Auth & Profiles" },
        { time: "02", label: "Feed & Likes", active: true },
        { time: "03", label: "Image Uploads" },
      ],
      stackLabel: "REACT · NEXT.JS · TAILWIND · SUPABASE",
      ctaLabel: "View on GitHub",
      ctaUrl: "https://github.com/varad-zen",
    },
    {
      id: "kjsce-abhiyantriki-recap",
      index: "04",
      title: "KJSCE Abhiyantriki — Recap Film",
      meta: "FILMMAKING · RECAP REEL · KJSCE",
      badge: "FILM // EVENT RECAP",
      description:
        "A filmmaking recap reel documenting Abhiyantriki, KJSCE's annual technical festival—bringing together campus energy, student showcases, and storytelling edits into a cohesive highlight film.",
      scrubberLabel: "STORY ARC",
      scrubberTime: "FESTIVAL RECAP",
      chapters: [
        { time: "00:00", label: "Campus Setup" },
        { time: "00:25", label: "Tech Showcases", active: true },
        { time: "00:55", label: "Closing Highlights" },
      ],
      stackLabel: "FILMMAKING · STORYTELLING · COLOR GRADING",
      ctaLabel: "Watch recap",
      ctaUrl: "https://youtube.com/@your-youtube-handle",
    },
  ] as ProjectItem[],
};
