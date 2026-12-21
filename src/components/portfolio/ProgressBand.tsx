"use client";

import { useEffect, useRef, useState } from "react";
import { ProgressBranch } from "@/data/portfolio";
import { DraftingSurface } from "@/components/portfolio/DraftingSurface";

interface ProgressBandProps {
  heading: string;
  latestWeek: number;
  targetWeeks: number;
  progressPercent: number;
  branches: ProgressBranch[];
}

export function ProgressBand({
  heading,
  latestWeek,
  targetWeeks,
  progressPercent,
  branches,
}: ProgressBandProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [displayPct, setDisplayPct] = useState(0);
  const [hoveredBranch, setHoveredBranch] = useState<number | null>(null);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setInView(true);
      setDisplayPct(progressPercent);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const centerDelta = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      setParallaxY(Math.max(-28, Math.min(28, centerDelta * 36)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [progressPercent]);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const duration = 850;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPct(Math.round(eased * progressPercent));
      if (t < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, progressPercent]);

  return (
    <section
      ref={sectionRef}
      id="progress"
      className="relative overflow-hidden bg-[#FFFFFF] border-y border-[#DFDBD0] py-14 sm:py-16"
    >
      {/* Continuous scroll-scrubbed archival index watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 top-1/2 font-serif text-[180px] sm:text-[240px] leading-none text-[#191714]/[0.035] will-change-transform"
        style={{ transform: `translate3d(0, calc(-50% + ${parallaxY}px), 0)` }}
      >
        01
      </span>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
              01 // PROGRESS OVER TIME
            </p>
            <h2 className="font-serif text-[30px] sm:text-[44px] leading-[1.1] text-[#191714]">
              {heading}
            </h2>
          </div>
          <span className="font-mono text-[12px] text-[#57534E] tabular-nums">
            {String(latestWeek).padStart(2, "0")} / {targetWeeks} WEEKS ·{" "}
            <span className="text-[#C2450E] font-medium">{displayPct}%</span>
          </span>
        </div>

        {/* 12px Hatched Progress Bar with scroll-triggered fill */}
        <div className="w-full h-3 bg-[#EFECE2] archival-hatch border border-[#DFDBD0] mb-8 overflow-hidden">
          <div
            className="h-full bg-[#C2450E] transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: inView ? `${progressPercent}%` : "0%" }}
          />
        </div>

        {/* 3 Interactive Drafting Branch Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {branches.map((branch, idx) => {
            const isHighlighted = branch.active || hoveredBranch === idx;
            return (
              <div
                key={branch.eyebrow}
                onMouseEnter={() => setHoveredBranch(idx)}
                onMouseLeave={() => setHoveredBranch(null)}
              >
                <DraftingSurface
                  crosshairs
                  showCoords
                  cursorTag={`BR 0${idx + 1}`}
                  className={`p-4 border transition-all duration-300 ${
                    isHighlighted
                      ? "border-[#191714] border-t-2 border-t-[#C2450E] bg-[#FAF7F0]/70 ink-shadow-sm"
                      : "border-[#DFDBD0] bg-[#FFFFFF]"
                  }`}
                >
                  <p
                    className={`font-mono text-[11px] uppercase tracking-[0.08em] mb-2 transition-colors ${
                      isHighlighted ? "text-[#C2450E] font-medium" : "text-[#57534E]"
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
                </DraftingSurface>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
