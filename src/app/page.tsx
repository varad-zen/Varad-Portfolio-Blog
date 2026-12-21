import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { Post } from "@/types/database";
import { HeroDiagram } from "@/components/portfolio/HeroDiagram";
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
  const latestWeek = Math.max(
    PORTFOLIO_CONFIG.brand.currentWeek,
    posts.reduce((max, p) => Math.max(max, p.week_number), 1)
  );
  const progressPercent = Math.min(
    100,
    Math.round((latestWeek / PORTFOLIO_CONFIG.progress.targetWeeks) * 100)
  );

  const { brand, progress, projects, skills, links } = PORTFOLIO_CONFIG;

  return (
    <div className="min-h-screen paper-dot-grid text-[#191714]">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0]/95 backdrop-blur-xs border-b border-[#DFDBD0]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="w-3 h-3 rounded-full bg-[#C2450E] inline-block" />
            <span className="font-serif text-[26px] leading-none text-[#191714] group-hover:text-[#C2450E] transition-colors">
              {brand.name}
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 font-sans text-[14px] font-semibold text-[#57534E]">
            <a href="#progress" className="hover:text-[#191714] transition-colors">
              Progress
            </a>
            <a href="#projects" className="hover:text-[#191714] transition-colors">
              Projects &amp; Reels
            </a>
            <a href="#vlogs" className="hover:text-[#191714] transition-colors">
              Vlogs &amp; Notes
            </a>
            <a href="#contact" className="hover:text-[#191714] transition-colors">
              Skills &amp; Contact
            </a>
          </nav>

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full bg-[#191714] text-[#FFFFFF] px-4 py-2 font-sans text-[13px] font-semibold hover:bg-[#C2450E] transition-colors"
          >
            <span className="font-mono text-[11px] opacity-80">&gt;_</span>
            <span>Admin terminal</span>
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section (Asymmetric 12-col split) */}
        <section className="py-12 sm:py-20">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left 7 cols */}
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3 mb-6">
                  <span className="font-mono text-[11px] font-medium uppercase bg-[#C2450E] text-[#FFFFFF] px-3 py-1 rounded-full tabular-nums">
                    WEEK {String(latestWeek).padStart(2, "0")} // STUDIO LOG
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E]">
                    {brand.roleStamp}
                  </span>
                </div>

                <h1 className="font-serif text-[44px] sm:text-[64px] lg:text-[72px] leading-[1.0] tracking-[-1px] text-[#191714] mb-6">
                  {brand.heroTitleTop}
                  <br />
                  <em className="italic text-[#C2450E]">{brand.heroTitleEmphasis}</em>{" "}
                  {brand.heroTitleEnd}
                </h1>

                <p className="font-sans text-[16px] sm:text-[18px] leading-[26px] sm:leading-[28px] text-[#57534E] max-w-[560px] mb-6">
                  {brand.heroLead}
                </p>

                {/* Inline Skill Pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {brand.heroPills.map((pill) => (
                    <span
                      key={pill}
                      className="font-mono text-[12px] text-[#191714] bg-[#FFFFFF] border border-[#DFDBD0] px-3 py-1 rounded-full"
                    >
                      {pill}
                    </span>
                  ))}
                </div>

                {/* Pill CTAs */}
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#vlogs"
                    className="inline-flex items-center gap-2 rounded-full bg-[#C2450E] text-[#FFFFFF] px-6 py-3 font-sans text-[14px] font-semibold hover:bg-[#191714] transition-colors"
                  >
                    <span>Watch week {latestWeek} vlog</span>
                    <span className="text-[11px]">▶</span>
                  </a>
                  <a
                    href="#projects"
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] text-[#191714] border border-[#191714] px-6 py-3 font-sans text-[14px] font-semibold hover:bg-[#EFECE2] transition-colors"
                  >
                    Explore builds &amp; reels
                  </a>
                </div>
              </div>

              {/* Right 5 cols: Geometric Branching Timeline Diagram */}
              <div className="lg:col-span-5">
                <HeroDiagram latestWeek={latestWeek} />
              </div>
            </div>
          </div>
        </section>

        {/* 01 // Progress Over Time */}
        <section
          id="progress"
          className="bg-[#FFFFFF] border-y border-[#DFDBD0] py-14 sm:py-16"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
                  01 // PROGRESS OVER TIME
                </p>
                <h2 className="font-serif text-[30px] sm:text-[44px] leading-[1.1] text-[#191714]">
                  {progress.heading}
                </h2>
              </div>
              <span className="font-mono text-[12px] text-[#57534E] tabular-nums">
                {String(latestWeek).padStart(2, "0")} / {progress.targetWeeks} WEEKS ·{" "}
                {progressPercent}%
              </span>
            </div>

            {/* 12px Hatched Progress Bar */}
            <div className="w-full h-3 bg-[#EFECE2] archival-hatch border border-[#DFDBD0] mb-8 overflow-hidden">
              <div
                className="h-full bg-[#C2450E] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* 3 Hairline-Bordered Branch Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {progress.branches.map((branch) => (
                <div
                  key={branch.eyebrow}
                  className={`pt-4 border-t ${
                    branch.active ? "border-[#C2450E]" : "border-[#DFDBD0]"
                  }`}
                >
                  <p
                    className={`font-mono text-[11px] uppercase tracking-[0.08em] mb-2 ${
                      branch.active ? "text-[#C2450E] font-medium" : "text-[#57534E]"
                    }`}
                  >
                    {branch.eyebrow}
                  </p>
                  <h3 className="font-sans text-[16px] font-semibold text-[#191714] mb-1.5">
                    {branch.title}
                  </h3>
                  <p className="font-sans text-[14px] leading-[22px] text-[#57534E]">
                    {branch.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 02 // Projects & Reels (Work Ledger + Inspector Stage) */}
        <WorkLedger projects={projects} />

        {/* 03 // Timecoded Vlogs & Essays (The Studio Tape) */}
        <StudioTape posts={posts} />
      </main>

      {/* Footer (3-Column Layout) */}
      <footer
        id="contact"
        className="bg-[#FAF7F0] border-t border-[#191714] py-14 sm:py-16"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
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

            {/* Col 2: 2-Column CODE & VIDEO Skills Matrix */}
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
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E] mb-2.5">
                    VIDEO
                  </p>
                  <ul className="space-y-1.5 font-sans text-[14px] text-[#57534E]">
                    {skills.video.map((skill) => (
                      <li key={skill}>{skill}</li>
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
                    className="hover:text-[#C2450E] transition-colors"
                  >
                    ✉ {links.email}
                  </a>
                </li>
                <li>
                  <a
                    href={links.github}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#C2450E] transition-colors"
                  >
                    &lt;&gt; {links.githubLabel}
                  </a>
                </li>
                <li>
                  <a
                    href={links.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#C2450E] transition-colors"
                  >
                    ▶ {links.youtubeLabel}
                  </a>
                </li>
                <li>
                  <a
                    href={links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#C2450E] transition-colors"
                  >
                    in {links.linkedinLabel}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
