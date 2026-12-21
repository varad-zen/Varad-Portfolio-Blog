import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PORTFOLIO_CONFIG, ProjectItem, RoadmapPhase } from "@/data/portfolio";
import { getJourneyStats } from "@/lib/journey";
import {
  DbProject,
  DbRoadmapPhase,
  Post,
  SiteSettings,
} from "@/types/database";
import { ChronologyRail } from "@/components/portfolio/ChronologyRail";
import { CursorInstrument } from "@/components/portfolio/CursorInstrument";
import { HeroDiagram } from "@/components/portfolio/HeroDiagram";
import { Magnetic } from "@/components/portfolio/Magnetic";
import {
  PublicThemeProvider,
  ThemeToggle,
} from "@/components/portfolio/PublicThemeProvider";
import { ProgressBand } from "@/components/portfolio/ProgressBand";
import { Reveal } from "@/components/portfolio/Reveal";
import { ScrollTicker } from "@/components/portfolio/ScrollTicker";
import { ShadedButton } from "@/components/portfolio/ShadedButton";
import { StatsCounterBand } from "@/components/portfolio/StatsCounterBand";
import { WorkLedger } from "@/components/portfolio/WorkLedger";
import { StudioTape } from "@/components/portfolio/StudioTape";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const supabase = await createClient();

  const [
    { data: siteData },
    { data: phasesData },
    { data: projectsData },
    { data: postsData },
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
    supabase
      .from("roadmap_phases")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("posts")
      .select("*")
      .eq("status", "published")
      .order("day_number", { ascending: false })
      .order("published_at", { ascending: false }),
  ]);

  const site = siteData as SiteSettings | null;
  const posts: Post[] = (postsData ?? []) as Post[];

  const phases: RoadmapPhase[] =
    phasesData && phasesData.length > 0
      ? (phasesData as DbRoadmapPhase[]).map((p) => ({
          code: p.code,
          shortLabel: p.short_label,
          status: p.status,
          title: p.title,
          focus: p.focus,
          description: p.description,
          topics: p.topics ?? [],
          deliverables: p.deliverables ?? [],
        }))
      : PORTFOLIO_CONFIG.progress.phases;

  const projects: ProjectItem[] =
    projectsData && projectsData.length > 0
      ? (projectsData as DbProject[]).map((p) => ({
          id: p.id,
          index: p.index_label,
          title: p.title,
          meta: p.meta,
          badge: p.badge,
          description: p.description,
          scrubberLabel: p.scrubber_label,
          scrubberTime: p.scrubber_time,
          chapters: Array.isArray(p.chapters) ? p.chapters : [],
          stackLabel: p.stack_label,
          ctaLabel: p.cta_label,
          ctaUrl: p.cta_url,
        }))
      : PORTFOLIO_CONFIG.projects;

  const activePhaseIdx = Math.max(
    0,
    phases.findIndex((p) => p.status === "active")
  );
  const currentPhaseNum = activePhaseIdx + 1;
  const activePhase = phases[activePhaseIdx] ?? phases[0];

  const journey = getJourneyStats(site?.journey_start_date);

  // Resolved site settings (100% from Supabase with safe fallback)
  const name = site?.name ?? PORTFOLIO_CONFIG.brand.name;
  const roleStamp = site?.role_stamp ?? PORTFOLIO_CONFIG.brand.roleStamp;
  const deptStamp = site?.dept_stamp ?? PORTFOLIO_CONFIG.brand.deptStamp;
  const heroTitleTop = site?.hero_title_top ?? PORTFOLIO_CONFIG.brand.heroTitleTop;
  const heroTitleEmphasis =
    site?.hero_title_emphasis ?? PORTFOLIO_CONFIG.brand.heroTitleEmphasis;
  const heroTitleEnd = site?.hero_title_end ?? PORTFOLIO_CONFIG.brand.heroTitleEnd;
  const heroLead = site?.hero_lead ?? PORTFOLIO_CONFIG.brand.heroLead;
  const heroDiagramTitle =
    site?.hero_diagram_title ?? PORTFOLIO_CONFIG.brand.heroDiagramTitle;
  const heroDiagramMeta =
    activePhase
      ? `${activePhase.code} · ${activePhase.title.toUpperCase()}`
      : (site?.hero_diagram_meta ?? PORTFOLIO_CONFIG.brand.heroDiagramMeta);
  const heroPills =
    site?.hero_pills?.length ? site.hero_pills : PORTFOLIO_CONFIG.brand.heroPills;
  const footerBio = site?.footer_bio ?? PORTFOLIO_CONFIG.brand.footerBio;
  const availabilityStamp =
    site?.availability_stamp ?? PORTFOLIO_CONFIG.brand.availabilityStamp;
  const skillsCode =
    site?.skills_code?.length ? site.skills_code : PORTFOLIO_CONFIG.skills.code;
  const skillsVideo =
    site?.skills_video?.length ? site.skills_video : PORTFOLIO_CONFIG.skills.video;
  const email = site?.email ?? PORTFOLIO_CONFIG.links.email;
  const githubUrl = site?.github_url ?? PORTFOLIO_CONFIG.links.github;
  const githubLabel = site?.github_label ?? PORTFOLIO_CONFIG.links.githubLabel;
  const linkedinUrl = site?.linkedin_url ?? PORTFOLIO_CONFIG.links.linkedin;
  const linkedinLabel = site?.linkedin_label ?? PORTFOLIO_CONFIG.links.linkedinLabel;
  const progressHeading =
    site?.progress_heading ?? PORTFOLIO_CONFIG.progress.heading;

  return (
    <PublicThemeProvider>
      <CursorInstrument />
      <ChronologyRail />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-xs border-b border-[#DFDBD0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-3 h-3 rounded-full bg-[#C2450E] inline-block transition-transform duration-300 group-hover:scale-125" />
            <span className="font-serif text-[24px] md:text-[26px] leading-none text-[#191714] group-hover:text-[#C2450E] transition-colors">
              {name}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 font-sans text-[14px] font-semibold text-[#57534E]">
            <a
              href="#progress"
              className="hover:text-[#191714] transition-colors relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[1.5px] after:w-0 after:bg-[#C2450E] hover:after:w-full after:transition-all after:duration-200"
            >
              Progress
            </a>
            <a
              href="#projects"
              className="hover:text-[#191714] transition-colors relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[1.5px] after:w-0 after:bg-[#C2450E] hover:after:w-full after:transition-all after:duration-200"
            >
              Projects &amp; Reels
            </a>
            <a
              href="#vlogs"
              className="hover:text-[#191714] transition-colors relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[1.5px] after:w-0 after:bg-[#C2450E] hover:after:w-full after:transition-all after:duration-200"
            >
              Vlogs &amp; Notes
            </a>
            <a
              href="#contact"
              className="hover:text-[#191714] transition-colors relative after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-[1.5px] after:w-0 after:bg-[#C2450E] hover:after:w-full after:transition-all after:duration-200"
            >
              Skills &amp; Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            {/* Admin Terminal hidden on mobile */}
            <div className="hidden md:block">
              <Magnetic strength={0.2}>
                <ShadedButton
                  href="/admin"
                  variant="dark"
                  cursorTag="TERM"
                  transitionMode="to-dark"
                  className="px-4 py-2 text-[13px]"
                >
                  <span className="font-mono text-[11px] opacity-80">&gt;_</span>
                  <span>Admin terminal</span>
                </ShadedButton>
              </Magnetic>
            </div>
          </div>
        </div>

        {/* Mobile-only compact horizontal section jump strip */}
        <nav
          aria-label="Mobile section navigation"
          className="md:hidden border-t border-[#DFDBD0] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#57534E]"
        >
          <a href="#progress" className="shrink-0 py-0.5 hover:text-[#C2450E]">
            01 Progress
          </a>
          <span className="text-[#DFDBD0]">·</span>
          <a href="#projects" className="shrink-0 py-0.5 hover:text-[#C2450E]">
            02 Projects
          </a>
          <span className="text-[#DFDBD0]">·</span>
          <a href="#vlogs" className="shrink-0 py-0.5 hover:text-[#C2450E]">
            03 Vlogs
          </a>
          <span className="text-[#DFDBD0]">·</span>
          <a href="#contact" className="shrink-0 py-0.5 hover:text-[#C2450E]">
            04 Contact
          </a>
        </nav>
      </header>

      <main>
        {/* ================================================================
            MOBILE HERO (< md): Bespoke Editorial Magazine-Cover Layout
           ================================================================ */}
        <section className="md:hidden pt-5 pb-8">
          <div className="px-4">
            {/* Compact Masthead Row */}
            <div className="flex items-center justify-between gap-2 pb-3 mb-5 border-b border-[#DFDBD0]">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#C2450E] tabular-nums">
                DAY {journey.dayPadded} · WEEK {journey.weekPadded}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E] flex items-center gap-1.5">
                <span className="relative inline-flex items-center justify-center w-2 h-2">
                  <span className="absolute inset-0 rounded-full bg-[#C2450E] animate-signal-ping" />
                  <span className="relative w-1.5 h-1.5 rounded-full bg-[#C2450E]" />
                </span>
                <span>{roleStamp.split("&")[0].trim()} &amp; FILM</span>
              </span>
            </div>

            {/* Dramatic Editorial Display Headline */}
            <h1 className="font-serif text-[50px] leading-[0.98] tracking-[-1.2px] text-[#191714] mb-4">
              {heroTitleTop}
              <br />
              <em className="italic text-[#C2450E]">{heroTitleEmphasis}</em>{" "}
              {heroTitleEnd}
            </h1>

            {/* Crisp Editorial Lead */}
            <p className="font-sans text-[14.5px] leading-[22px] text-[#57534E] mb-5">
              {heroLead}
            </p>

            {/* Single-Row Side-by-Side Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 mb-5">
              <ShadedButton
                href="#vlogs"
                variant="primary"
                className="w-full py-2.5 px-3 text-[13px]"
              >
                <span>Day {journey.day} vlog</span>
                <span className="text-[10px]">▶</span>
              </ShadedButton>
              <ShadedButton
                href="#projects"
                variant="secondary"
                className="w-full py-2.5 px-3 text-[13px]"
              >
                <span>Builds &amp; films</span>
              </ShadedButton>
            </div>

            {/* Sleek Single-Line Horizontal Skill Strip with smooth right fade */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-6 pr-8"
              style={{
                maskImage:
                  "linear-gradient(to right, #000 0%, #000 84%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, #000 0%, #000 84%, transparent 100%)",
              }}
            >
              {heroPills.map((pill) => (
                <span
                  key={`mob-pill-${pill}`}
                  className="shrink-0 font-mono text-[10.5px] text-[#57534E] bg-[#FFFFFF] border border-[#DFDBD0] px-2.5 py-1 rounded-full whitespace-nowrap"
                >
                  {pill}
                </span>
              ))}
            </div>

            {/* Compact Signature Horizontal Timeline Plate (fits cleanly above the fold) */}
            <div className="relative bg-[#FFFFFF] border-2 border-[#191714] overflow-hidden ink-shadow-sm">
              {/* Top-right geometric tangerine circle */}
              <div
                aria-hidden="true"
                className="absolute -top-11 -right-11 w-32 h-32 rounded-full bg-[#C2450E]"
              />
              {/* Bottom-left subtle hatched corner */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 left-0 w-24 h-12 bg-[#EFECE2] archival-hatch border-t border-r border-[#DFDBD0]"
              />
              {/* Horizontal SVG Branching Timeline */}
              <svg
                viewBox="0 0 360 140"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
                aria-hidden="true"
              >
                <line
                  x1="16"
                  y1="116"
                  x2="344"
                  y2="116"
                  stroke="#191714"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
                <path
                  d="M 28 116 C 115 116, 175 88, 245 58 C 282 42, 314 34, 346 30"
                  stroke="#C2450E"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="animate-draw-branch"
                />
                <path
                  d="M 102 116 C 175 116, 220 76, 282 44 C 306 32, 328 26, 350 22"
                  stroke="#B87A14"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  className="animate-draw-branch-delayed"
                />
                <circle cx="28" cy="116" r="4" fill="#191714" />
                <circle cx="102" cy="116" r="3.5" fill="#FAF7F0" stroke="#191714" strokeWidth="1.25" />
                <circle cx="245" cy="58" r="4" fill="#C2450E" />
              </svg>

              <div className="relative z-10 p-4 flex flex-col justify-between min-h-[162px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E]">
                    ACTIVE TRACK
                  </span>
                  <span className="font-mono text-[10px] font-semibold bg-[#FAF7F0] text-[#191714] border border-[#191714] px-2 py-0.5 tabular-nums">
                    DAY {journey.dayPadded}
                  </span>
                </div>

                <div className="my-2.5 bg-[#FFFFFF] border border-[#191714] px-3 py-2.5 max-w-[82%]">
                  <p className="font-serif text-[20px] leading-[1.15] text-[#191714] truncate">
                    {heroDiagramTitle}
                  </p>
                  <p className="font-mono text-[10px] text-[#C2450E] mt-0.5 tracking-[0.04em]">
                    {heroDiagramMeta}
                  </p>
                </div>

                <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.08em] text-[#57534E] pt-1">
                  <span className="bg-[#FAF7F0] px-1.5 py-0.5 border border-[#DFDBD0]">
                    {deptStamp}
                  </span>
                  <span className="text-[#191714] font-medium bg-[#FAF7F0] px-1.5 py-0.5">
                    LIVE ●
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            DESKTOP HERO (md+): Asymmetric 12-Col Editorial Split
           ================================================================ */}
        <section className="hidden md:block py-14 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-12 gap-8 items-center">
              {/* Left 7 cols */}
              <div className="col-span-7">
                <Reveal delayMs={0}>
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    <span className="font-mono text-[11px] font-medium uppercase bg-[#C2450E] text-[#FFFFFF] px-3 py-1 rounded-full tabular-nums">
                      DAY {journey.dayPadded} · WEEK {journey.weekPadded} // STUDIO LOG
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                      {roleStamp}
                    </span>
                  </div>
                </Reveal>

                <Reveal delayMs={80}>
                  <h1 className="font-serif text-[52px] lg:text-[72px] leading-[1.0] tracking-[-1px] text-[#191714] mb-6">
                    {heroTitleTop}
                    <br />
                    <em className="italic text-[#C2450E]">{heroTitleEmphasis}</em>{" "}
                    {heroTitleEnd}
                  </h1>
                </Reveal>

                <Reveal delayMs={150}>
                  <p className="font-sans text-[17px] lg:text-[18px] leading-[27px] lg:leading-[28px] text-[#57534E] max-w-[560px] mb-6">
                    {heroLead}
                  </p>
                </Reveal>

                {/* Interactive Tactile Skill Pills (3 + 3 grid) */}
                <Reveal delayMs={210}>
                  <div className="grid grid-cols-3 gap-2.5 max-w-[490px] mb-8">
                    {heroPills.map((pill) => (
                      <span
                        key={pill}
                        className="font-mono text-[12px] text-center text-[#191714] bg-[#FFFFFF] border border-[#191714]/35 px-3 py-1.5 rounded-full ink-shadow-sm hover:border-[#C2450E] hover:bg-[#FBECE4] cursor-default whitespace-nowrap"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </Reveal>

                {/* Magnetic Shaded Pill CTAs */}
                <Reveal delayMs={270}>
                  <div className="flex flex-wrap items-center gap-4">
                    <Magnetic>
                      <ShadedButton
                        href="#vlogs"
                        variant="primary"
                        cursorTag="WATCH"
                        className="px-6 py-3 text-[14px]"
                      >
                        <span>Watch day {journey.day} vlog</span>
                        <span className="text-[11px]">▶</span>
                      </ShadedButton>
                    </Magnetic>
                    <Magnetic>
                      <ShadedButton
                        href="#projects"
                        variant="secondary"
                        cursorTag="EXPLORE"
                        className="px-6 py-3 text-[14px]"
                      >
                        <span>Explore builds &amp; films</span>
                      </ShadedButton>
                    </Magnetic>
                  </div>
                </Reveal>
              </div>

              {/* Right 5 cols: Interactive Cursor-Reactive Branching Timeline Diagram */}
              <div className="col-span-5">
                <Reveal delayMs={140}>
                  <HeroDiagram
                    dayPadded={journey.dayPadded}
                    weekPadded={journey.weekPadded}
                    diagramTitle={heroDiagramTitle}
                    diagramMeta={heroDiagramMeta}
                    deptStamp={deptStamp}
                  />
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* Continuous Scroll-Scrubbed Instrumentation Ticker */}
        <ScrollTicker
          dayPadded={journey.dayPadded}
          weekPadded={journey.weekPadded}
          activePhaseLabel={heroDiagramMeta}
          pills={heroPills}
        />

        {/* 01 // Progress Over Time (5-Phase Engineering Roadmap from Supabase) */}
        <ProgressBand
          heading={progressHeading}
          dayPadded={journey.dayPadded}
          weekPadded={journey.weekPadded}
          currentPhase={currentPhaseNum}
          totalPhases={phases.length}
          phases={phases}
        />

        {/* 02 // Projects & Reels (from Supabase) */}
        <Reveal>
          <WorkLedger projects={projects} />
        </Reveal>

        {/* Compact Scroll-Triggered Journey Counters */}
        <StatsCounterBand
          days={journey.day}
          weeks={journey.week}
          vlogsCount={posts.length}
          projectsCount={projects.length}
        />

        {/* 03 // Daily Vlogs & Notes (from Supabase) */}
        <Reveal>
          <StudioTape
            posts={posts}
            currentDayPadded={journey.dayPadded}
            currentWeekPadded={journey.weekPadded}
          />
        </Reveal>
      </main>

      {/* Footer (3-Column Layout, from Supabase) */}
      <footer
        id="contact"
        className="relative overflow-hidden bg-[#FAF7F0] border-t border-[#191714] py-14 sm:py-16"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -left-4 top-1/2 -translate-y-1/2 font-serif text-[180px] sm:text-[240px] leading-none text-[#191714]/[0.065]"
        >
          04
        </span>
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              {/* Col 1: Bio + Availability Stamp */}
              <div className="md:col-span-5">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C2450E] inline-block" />
                  <span className="font-serif text-[26px] leading-none text-[#191714]">
                    {name}
                  </span>
                </div>
                <p className="font-sans text-[14px] leading-[22px] text-[#57534E] max-w-sm mb-4">
                  {footerBio}
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E]">
                  {availabilityStamp}
                </p>
              </div>

              {/* Col 2: 2-Column CODE & FILMMAKING Skills Matrix */}
              <div className="md:col-span-4">
                <h3 className="font-sans text-[14px] font-semibold text-[#191714] mb-4">
                  Skills &amp; Stack
                </h3>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E] mb-2.5">
                      CODE
                    </p>
                    <ul className="space-y-1.5 font-sans text-[14px] text-[#57534E]">
                      {skillsCode.map((skill) => (
                        <li
                          key={skill}
                          className="transition-all duration-150 hover:text-[#191714] hover:translate-x-1"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E] mb-2.5">
                      FILMMAKING
                    </p>
                    <ul className="space-y-1.5 font-sans text-[14px] text-[#57534E]">
                      {skillsVideo.map((skill) => (
                        <li
                          key={skill}
                          className="transition-all duration-150 hover:text-[#191714] hover:translate-x-1"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Col 3: Contact Links */}
              <div className="md:col-span-3">
                <h3 className="font-sans text-[14px] font-semibold text-[#191714] mb-4">
                  Contact
                </h3>
                <ul className="space-y-2.5 font-mono text-[12px] text-[#57534E]">
                  <li>
                    <a
                      href={`mailto:${email}`}
                      data-cursor="MAIL"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      ✉ {email}
                    </a>
                  </li>
                  <li>
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN ↗"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      &lt;&gt; {githubLabel}
                    </a>
                  </li>
                  <li>
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN ↗"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      in {linkedinLabel}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </footer>
    </PublicThemeProvider>
  );
}
