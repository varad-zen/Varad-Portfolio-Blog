"use client";

import { useState } from "react";
import Link from "next/link";
import { ProjectItem } from "@/data/portfolio";

interface WorkLedgerProps {
  projects: ProjectItem[];
}

export function WorkLedger({ projects }: WorkLedgerProps) {
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? "");
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(1);

  const activeProject =
    projects.find((p) => p.id === selectedId) ?? projects[0];

  if (!activeProject) return null;

  const isInternalLink = activeProject.ctaUrl.startsWith("/");

  const handleSelectProject = (project: ProjectItem) => {
    setSelectedId(project.id);
    const defaultChapter = project.chapters.findIndex((c) => c.active);
    setActiveChapterIdx(defaultChapter >= 0 ? defaultChapter : 0);
  };

  return (
    <section id="projects" className="py-16 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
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

        {/* 12-Col Ledger + Inspector Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 cols: Numbered Typographic List (No cards) */}
          <div className="lg:col-span-6 border-t border-[#191714]">
            {projects.map((project) => {
              const isSelected = project.id === activeProject.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => handleSelectProject(project)}
                  className={`w-full text-left py-4 px-3 border-b border-[#DFDBD0] flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#FFFFFF] border-l-2 border-l-[#C2450E]"
                      : "hover:bg-[#EFECE2]/60"
                  }`}
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-[12px] text-[#57534E] tabular-nums shrink-0">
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
                      <span className="font-mono text-[14px] text-[#57534E]">→</span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right 6 cols: Single Bordered Inspector Stage */}
          <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#191714] p-6 sm:p-7">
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
              <div className="flex flex-wrap gap-2">
                {activeProject.chapters.map((chapter, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={`${activeProject.id}-${chapter.label}`}
                      type="button"
                      onClick={() => setActiveChapterIdx(idx)}
                      className={`font-mono text-[11px] px-2.5 py-1 transition-colors cursor-pointer tabular-nums ${
                        isActive
                          ? "bg-[#C2450E] text-[#FFFFFF]"
                          : "bg-[#FFFFFF] text-[#191714] border border-[#DFDBD0] hover:border-[#191714]"
                      }`}
                    >
                      {chapter.time} {chapter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DFDBD0]">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#57534E]">
                {activeProject.stackLabel}
              </span>
              {isInternalLink ? (
                <Link
                  href={activeProject.ctaUrl}
                  className="font-sans text-[13px] font-semibold text-[#C2450E] hover:text-[#191714] transition-colors"
                >
                  {activeProject.ctaLabel} ↗
                </Link>
              ) : (
                <a
                  href={activeProject.ctaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-sans text-[13px] font-semibold text-[#C2450E] hover:text-[#191714] transition-colors"
                >
                  {activeProject.ctaLabel} ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
