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

export interface ProgressBranch {
  eyebrow: string;
  title: string;
  description: string;
  active?: boolean;
}

export const PORTFOLIO_CONFIG = {
  brand: {
    name: "Varad",
    adminOsStamp: "VARAD_OS // ADMIN",
    roleStamp: "ENGINEER & FILMMAKER",
    currentWeek: 4,
    totalPlannedWeeks: 16,
    fileStamp: "FILE // 004-A",
    fpsStamp: "24.00 FPS",
    deptStamp: "DEPT: CODE & FILM",
    heroTitleTop: "Code with precision,",
    heroTitleEmphasis: "cut",
    heroTitleEnd: "with rhythm.",
    heroLead:
      "I'm Varad—first-year engineering student at KJSCE building indie software, learning full-stack web dev (React, Next.js, Python/FastAPI), and documenting the process through code and short-form video.",
    heroDiagramTitle: "VARAD_OS + Studio Log 04",
    heroDiagramMeta: "NEXT.JS · FASTAPI · 24FPS",
    heroPills: [
      "Next.js",
      "React",
      "TypeScript",
      "Python / FastAPI",
      "Supabase",
      "Short-Form Video",
    ],
    footerBio:
      "First-year engineering student at KJSCE building indie software, learning full-stack web dev, and documenting every week of the craft through code and short-form video.",
    availabilityStamp: "OPEN FOR INDIE COLLABS & BUILD SPRINTS",
  },
  skills: {
    code: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Python",
      "FastAPI",
      "Flutter",
      "Supabase",
    ],
    video: [
      "Short-Form Devlogs",
      "Storyboarding & Pacing",
      "Color Grading",
      "Sound Design",
    ],
  },
  links: {
    email: "varad@example.com",
    github: "https://github.com/your-github-handle",
    githubLabel: "github.com/your-github-handle",
    youtube: "https://youtube.com/@your-youtube-handle",
    youtubeLabel: "youtube.com/@your-youtube-handle",
    linkedin: "https://linkedin.com/in/your-linkedin-handle",
    linkedinLabel: "linkedin.com/in/your-linkedin-handle",
  },
  progress: {
    heading: "Documenting the craft in public",
    completedWeeks: 4,
    targetWeeks: 16,
    branches: [
      {
        eyebrow: "BRANCH 01 · WKS 01–02",
        title: "Foundations & Rhythm",
        description:
          "First-year KJSCE engineering fundamentals, React + TypeScript mental models, and shooting clean 24fps desk B-roll.",
      },
      {
        eyebrow: "BRANCH 02 · WKS 03–04",
        title: "Full-Stack & FastAPI",
        description:
          "Building Python/FastAPI APIs, Next.js App Router apps, and Supabase Row Level Security with short-form build logs.",
      },
      {
        eyebrow: "ACTIVE BRANCH · WKS 05+",
        title: "Indie Software & Studio",
        description:
          "Shipping indie web & Flutter tools, refining VARAD_OS, and publishing weekly vlogs of every win and failure.",
        active: true,
      },
    ] as ProgressBranch[],
  },
  projects: [
    {
      id: "varad-os",
      index: "01",
      title: "VARAD_OS — Studio & Log",
      meta: "NEXT.JS · SUPABASE · CODEMIRROR 6",
      badge: "SYSTEM // LIVE · RLS LOCKED",
      description:
        "Dual-surface portfolio and daily devlog engine pairing an archival editorial public site with a locked 16:9 Stark-inspired Markdown cockpit and VS Code-style autocomplete.",
      scrubberLabel: "ARCHITECTURE PIPELINE",
      scrubberTime: "03 / 03 LIVE",
      chapters: [
        { time: "01", label: "Editorial Paper" },
        { time: "02", label: "Stark Cockpit", active: true },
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
        "FastAPI microservice built to log KJSCE engineering study blocks, track coding streaks, and emit weekly telemetry snapshots for devlog overlays.",
      scrubberLabel: "ENDPOINT TIMELINE",
      scrubberTime: "00:42 / 01:15",
      chapters: [
        { time: "00:00", label: "FastAPI Schema" },
        { time: "00:28", label: "Async Queries", active: true },
        { time: "00:55", label: "JSON Export" },
      ],
      stackLabel: "PYTHON · FASTAPI · PYDANTIC · SUPABASE",
      ctaLabel: "View repository",
      ctaUrl: "https://github.com/your-github-handle",
    },
    {
      id: "flutter-pocket-notes",
      index: "03",
      title: "FieldCut — Pocket Shot List",
      meta: "FLUTTER · DART · LOCAL-FIRST",
      badge: "MOBILE // 60 FPS · FLUTTER",
      description:
        "Lightweight Flutter companion app for jotting down B-roll angles, hook lines, and lens notes on campus before hitting record.",
      scrubberLabel: "SHOOT WORKFLOW",
      scrubberTime: "01:05 / 02:10",
      chapters: [
        { time: "00:00", label: "Hook Capture" },
        { time: "00:40", label: "Shot Checklist", active: true },
        { time: "01:30", label: "Export Notes" },
      ],
      stackLabel: "FLUTTER · DART · SUPABASE",
      ctaLabel: "View repository",
      ctaUrl: "https://github.com/your-github-handle",
    },
    {
      id: "kjsce-reel-01",
      index: "04",
      title: "Build-in-Public Reel — Cut 01",
      meta: "SHORT-FORM VIDEO · 01:12 · 24 FPS",
      badge: "REEL // 01:12 · 4K 24FPS",
      description:
        "Seventy-two seconds of rhythm-matched coding timelapses, kinetic captions, and desk sound design documenting my first month shipping indie software.",
      scrubberLabel: "TIMELINE SCRUBBER",
      scrubberTime: "00:26 / 01:12",
      chapters: [
        { time: "00:00", label: "Intro Hook" },
        { time: "00:18", label: "Rhythm Cut", active: true },
        { time: "00:52", label: "Color Pass" },
      ],
      stackLabel: "SHORT-FORM VIDEO · SOUND DESIGN · COLOR",
      ctaLabel: "Watch on YouTube",
      ctaUrl: "https://youtube.com/@your-youtube-handle",
    },
  ] as ProjectItem[],
};
