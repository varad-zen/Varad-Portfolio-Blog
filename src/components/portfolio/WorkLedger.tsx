"use client";

import { useEffect, useRef, useState } from "react";
import { ProjectItem } from "@/data/portfolio";
import { DraftingSurface } from "@/components/portfolio/DraftingSurface";
import { ShadedButton } from "@/components/portfolio/ShadedButton";

interface WorkLedgerProps {
  projects: ProjectItem[];
}

export function WorkLedger({ projects }: WorkLedgerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? "");
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(1);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const centerDelta = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      setParallaxY(Math.max(-32, Math.min(32, centerDelta * 40)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeProject =
    projects.find((p) => p.id === selectedId) ?? projects[0];

  if (!activeProject) return null;

  const isInternalLink =
    activeProject.ctaUrl.startsWith("/") || activeProject.ctaUrl.startsWith("#");
  const scrubberPct =
    activeProject.chapters.length > 0
      ? Math.round(((activeChapterIdx + 1) / activeProject.chapters.length) * 100)
      : 100;

  const handleSelectProject = (project: ProjectItem) => {
    setSelectedId(project.id);
    const defaultChapter = project.chapters.findIndex((c) => c.active);
    setActiveChapterIdx(defaultChapter >= 0 ? defaultChapter : 0);
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative overflow-hidden py-16 sm:py-20"
    >
      {/* Continuous scroll-scrubbed archival index watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -left-4 top-1/2 font-serif text-[180px] sm:text-[240px] leading-none text-[#191714]/[0.065] will-change-transform"
        style={{ transform: `translate3d(0, calc(-50% + ${parallaxY}px), 0)` }}
      >
        02
      </span>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
              02 // PROJECTS &amp; REELS
            </p>
            <h2 className="font-serif text-[32px] sm:text-[44px] leading-[1.1] text-[#191714]">
              Selected builds &amp; cuts
            </h2>
          </div>
          <p className="font-mono text-[12px] text-[#57534E]">
            Click any row to inspect specs or scrub chapters
          </p>
        </div>

        {/* Mobile-only Horizontal Project Selector Pills (aligned cleanly with 16px inset) */}
        <div
          className="lg:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-4 pr-6 snap-x"
          style={{
            maskImage:
              "linear-gradient(to right, #000 0%, #000 88%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, #000 0%, #000 88%, transparent 100%)",
          }}
        >
          {projects.map((project) => {
            const isSelected = project.id === activeProject.id;
            return (
              <button
                key={`mob-${project.id}`}
                type="button"
                onClick={() => handleSelectProject(project)}
                className={`shrink-0 snap-start px-3.5 py-2 border font-mono text-[11px] flex items-center gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#C2450E] text-[#FFFFFF] border-[#191714] ink-shadow-sm"
                    : "bg-[#FFFFFF] text-[#191714] border-[#191714]/40"
                }`}
              >
                <span className="tabular-nums opacity-80">{project.index}</span>
                <span className="font-sans font-semibold text-[12px] whitespace-nowrap">
                  {project.title.split("—")[0].trim()}
                </span>
              </button>
            );
          })}
        </div>

        {/* 12-Col Ledger + Interactive Drafting Inspector Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 cols: Desktop Numbered Typographic List (hidden on mobile since pill bar handles it) */}
          <div className="hidden lg:block lg:col-span-6 border-t border-[#191714]">
            {projects.map((project) => {
              const isSelected = project.id === activeProject.id;
              return (
                <DraftingSurface
                  key={project.id}
                  crosshairs={false}
                  spotlightColor="rgba(194, 69, 14, 0.11)"
                  className={`border-b border-[#DFDBD0] transition-all duration-200 ${
                    isSelected
                      ? "bg-[#FFFFFF] border-l-2 border-l-[#C2450E] ink-shadow-sm"
                      : "border-l-2 border-l-transparent hover:border-l-[#191714]/50"
                  }`}
                >
                  <button
                    type="button"
                    data-cursor="INSPECT"
                    onClick={() => handleSelectProject(project)}
                    className="group w-full text-left py-4 px-3.5 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 min-w-0 transition-transform duration-200 group-hover:translate-x-1.5">
                      <span
                        className={`font-mono text-[12px] tabular-nums shrink-0 transition-colors ${
                          isSelected
                            ? "text-[#C2450E] font-medium"
                            : "text-[#57534E] group-hover:text-[#191714]"
                        }`}
                      >
                        {project.index}
                      </span>
                      <div className="min-w-0">
                        <p className="font-serif text-[22px] sm:text-[25px] leading-[1.2] text-[#191714] truncate">
                          {project.title}
                        </p>
                        <p className="font-mono text-[11px] text-[#57534E] tracking-[0.05em] uppercase mt-0.5">
                          {project.meta}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 pl-2">
                      {isSelected ? (
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full bg-[#C2450E]"
                          aria-label="Selected"
                        />
                      ) : (
                        <span className="inline-block font-mono text-[14px] text-[#57534E] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#C2450E]">
                          →
                        </span>
                      )}
                    </span>
                  </button>
                </DraftingSurface>
              );
            })}
          </div>

          {/* Right 6 cols: Interactive Drafting Inspector Stage (Crosshairs + Tilt + Shading) */}
          <div className="lg:col-span-6">
            <DraftingSurface
              crosshairs
              tilt
              showCoords
              cursorTag="STAGE"
              className="bg-[#FFFFFF] border-2 border-[#191714] p-6 sm:p-7 ink-shadow-md"
            >
              <div key={activeProject.id} className="animate-stage-in">
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#DFDBD0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E]">
                    {activeProject.badge}
                  </span>
                  <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                    ITEM {activeProject.index} / {String(projects.length).padStart(2, "0")}
                  </span>
                </div>

                <div className="py-5">
                  <h3 className="font-serif text-[28px] sm:text-[30px] leading-[1.2] text-[#191714] mb-3">
                    {activeProject.title}
                  </h3>
                  <p className="font-sans text-[15px] leading-[24px] text-[#57534E]">
                    {activeProject.description}
                  </p>
                </div>

                {/* Warm Sand Scrubber Track */}
                <div className="bg-[#EFECE2] border border-[#DFDBD0] p-4 mb-5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[#57534E] mb-3 tabular-nums">
                    <span>{activeProject.scrubberLabel}</span>
                    <span>{activeProject.scrubberTime}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {activeProject.chapters.map((chapter, idx) => {
                      const isActive = idx === activeChapterIdx;
                      return (
                        <button
                          key={`${activeProject.id}-${chapter.label}`}
                          type="button"
                          data-cursor="SCRUB"
                          onClick={() => setActiveChapterIdx(idx)}
                          className={`font-mono text-[11px] px-2.5 py-1 cursor-pointer tabular-nums ink-shadow-sm ${
                            isActive
                              ? "bg-[#C2450E] text-[#FFFFFF] border border-[#191714]"
                              : "bg-[#FFFFFF] text-[#191714] border border-[#191714]/40 hover:border-[#191714]"
                          }`}
                        >
                          {chapter.time} {chapter.label}
                        </button>
                      );
                    })}
                  </div>
                  {/* Animated Scrubber Bar */}
                  <div className="w-full h-1.5 bg-[#DFDBD0] overflow-hidden">
                    <div
                      className="h-full bg-[#C2450E] transition-[width] duration-300 ease-out"
                      style={{ width: `${scrubberPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DFDBD0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#57534E]">
                    {activeProject.stackLabel}
                  </span>
                  {activeProject.ctaUrl === "/admin" ? (
                    <div className="hidden md:block">
                      <ShadedButton
                        href={activeProject.ctaUrl}
                        external={false}
                        variant="secondary"
                        cursorTag="OPEN ↗"
                        transitionMode="to-dark"
                        className="px-4 py-1.5 text-[12px]"
                      >
                        <span>{activeProject.ctaLabel} ↗</span>
                      </ShadedButton>
                    </div>
                  ) : (
                    <ShadedButton
                      href={activeProject.ctaUrl}
                      external={!isInternalLink}
                      variant="secondary"
                      cursorTag="OPEN ↗"
                      className="px-4 py-1.5 text-[12px]"
                    >
                      <span>{activeProject.ctaLabel} ↗</span>
                    </ShadedButton>
                  )}
                </div>
              </div>
            </DraftingSurface>
          </div>
        </div>
      </div>
    </section>
  );
}
