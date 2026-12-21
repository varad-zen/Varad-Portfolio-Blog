import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { getJourneyStats } from "@/lib/journey";
import { Post } from "@/types/database";
import { ChronologyRail } from "@/components/portfolio/ChronologyRail";
import { CursorInstrument } from "@/components/portfolio/CursorInstrument";
import { HeroDiagram } from "@/components/portfolio/HeroDiagram";
import { Magnetic } from "@/components/portfolio/Magnetic";
import { ProgressBand } from "@/components/portfolio/ProgressBand";
import { Reveal } from "@/components/portfolio/Reveal";
import { ScrollTicker } from "@/components/portfolio/ScrollTicker";
import { ShadedButton } from "@/components/portfolio/ShadedButton";
import { StatsCounterBand } from "@/components/portfolio/StatsCounterBand";
import { WorkLedger } from "@/components/portfolio/WorkLedger";
import { StudioTape } from "@/components/portfolio/StudioTape";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("posts")
    .select("*")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("week_number", { ascending: false })
    .order("published_at", { ascending: false });

  const posts: Post[] = (data ?? []) as Post[];
  const journey = getJourneyStats();
  const { brand, progress, projects, skills, links } = PORTFOLIO_CONFIG;

  return (
    <div id="top" className="min-h-screen paper-dot-grid text-[#191714]">
      <CursorInstrument />
      <ChronologyRail />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-xs border-b border-[#DFDBD0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-3 h-3 rounded-full bg-[#C2450E] inline-block transition-transform duration-300 group-hover:scale-125" />
            <span className="font-serif text-[26px] leading-none text-[#191714] group-hover:text-[#C2450E] transition-colors">
              {brand.name}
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
      </header>

      <main>
        {/* Hero Section (Asymmetric 12-col split) */}
        <section className="py-12 sm:py-20">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left 7 cols */}
              <div className="lg:col-span-7">
                <Reveal delayMs={0}>
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    <span className="font-mono text-[11px] font-medium uppercase bg-[#C2450E] text-[#FFFFFF] px-3 py-1 rounded-full tabular-nums">
                      DAY {journey.dayPadded} · WEEK {journey.weekPadded} // STUDIO LOG
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                      {brand.roleStamp}
                    </span>
                  </div>
                </Reveal>

                <Reveal delayMs={80}>
                  <h1 className="font-serif text-[44px] sm:text-[64px] lg:text-[72px] leading-[1.0] tracking-[-1px] text-[#191714] mb-6">
                    {brand.heroTitleTop}
                    <br />
                    <em className="italic text-[#C2450E]">{brand.heroTitleEmphasis}</em>{" "}
                    {brand.heroTitleEnd}
                  </h1>
                </Reveal>

                <Reveal delayMs={150}>
                  <p className="font-sans text-[16px] sm:text-[18px] leading-[26px] sm:leading-[28px] text-[#57534E] max-w-[560px] mb-6">
                    {brand.heroLead}
                  </p>
                </Reveal>

                {/* Interactive Tactile Skill Pills */}
                <Reveal delayMs={210}>
                  <div className="flex flex-wrap gap-2 mb-8">
                    {brand.heroPills.map((pill) => (
                      <span
                        key={pill}
                        className="font-mono text-[12px] text-[#191714] bg-[#FFFFFF] border border-[#191714]/35 px-3 py-1 rounded-full ink-shadow-sm hover:border-[#C2450E] hover:bg-[#FBECE4] cursor-default"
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
              <div className="lg:col-span-5">
                <Reveal delayMs={140}>
                  <HeroDiagram
                    dayPadded={journey.dayPadded}
                    weekPadded={journey.weekPadded}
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
        />

        {/* 01 // Progress Over Time (5-Phase Engineering Roadmap) */}
        <ProgressBand
          heading={progress.heading}
          dayPadded={journey.dayPadded}
          weekPadded={journey.weekPadded}
          currentPhase={progress.currentPhase}
          totalPhases={progress.totalPhases}
          phases={progress.phases}
        />

        {/* 02 // Projects & Reels (Cursor-Shaded Ledger + Drafting Inspector Stage) */}
        <Reveal>
          <WorkLedger projects={projects} />
        </Reveal>

        {/* Live Scroll-Triggered Journey Counters */}
        <StatsCounterBand
          days={journey.day}
          weeks={journey.week}
          vlogsCount={posts.length}
          projectsCount={projects.length}
        />

        {/* 03 // Timecoded Vlogs & Essays (The Studio Tape) */}
        <Reveal>
          <StudioTape
            posts={posts}
            currentDayPadded={journey.dayPadded}
            currentWeekPadded={journey.weekPadded}
          />
        </Reveal>
      </main>

      {/* Footer (3-Column Layout) */}
      <footer
        id="contact"
        className="bg-[#FAF7F0] border-t border-[#191714] py-14 sm:py-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <Reveal>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              {/* Col 1: Bio + Availability Stamp */}
              <div className="md:col-span-5">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C2450E] inline-block" />
                  <span className="font-serif text-[26px] leading-none text-[#191714]">
                    {brand.name}
                  </span>
                </div>
                <p className="font-sans text-[14px] leading-[22px] text-[#57534E] max-w-sm mb-4">
                  {brand.footerBio}
                </p>
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E]">
                  {brand.availabilityStamp}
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
                      {skills.code.map((skill) => (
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
                      {skills.video.map((skill) => (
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
                      href={`mailto:${links.email}`}
                      data-cursor="MAIL"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      ✉ {links.email}
                    </a>
                  </li>
                  <li>
                    <a
                      href={links.github}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN ↗"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      &lt;&gt; {links.githubLabel}
                    </a>
                  </li>
                  <li>
                    <a
                      href={links.youtube}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN ↗"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      ▶ {links.youtubeLabel}
                    </a>
                  </li>
                  <li>
                    <a
                      href={links.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      data-cursor="OPEN ↗"
                      className="inline-block hover:text-[#C2450E] hover:translate-x-1 transition-all duration-150"
                    >
                      in {links.linkedinLabel}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </footer>
    </div>
  );
}
