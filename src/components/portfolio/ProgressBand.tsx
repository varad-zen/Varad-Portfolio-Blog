"use client";

import { useEffect, useRef, useState } from "react";
import { RoadmapPhase } from "@/data/portfolio";
import { DraftingSurface } from "@/components/portfolio/DraftingSurface";
import { ShadedButton } from "@/components/portfolio/ShadedButton";

interface ProgressBandProps {
  heading: string;
  dayPadded: string;
  weekPadded: string;
  currentPhase: number;
  totalPhases: number;
  phases: RoadmapPhase[];
}

export function ProgressBand({
  heading,
  dayPadded,
  weekPadded,
  currentPhase,
  totalPhases,
  phases,
}: ProgressBandProps) {
  const currentIdx = Math.max(
    0,
    phases.findIndex((p) => p.status === "active")
  );
  const [selectedIdx, setSelectedIdx] = useState(currentIdx);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  const selectedPhase = phases[selectedIdx] ?? phases[0];
  const inspectedFillPct =
    phases.length > 1
      ? Math.round((selectedIdx / (phases.length - 1)) * 100)
      : 100;
  const currentFillPct =
    phases.length > 1
      ? Math.round((currentIdx / (phases.length - 1)) * 100)
      : 100;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const centerDelta =
        (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      setParallaxY(Math.max(-28, Math.min(28, centerDelta * 36)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  if (!selectedPhase) return null;

  const isSelectedCurrent = selectedPhase.status === "active";

  return (
    <section
      ref={sectionRef}
      id="progress"
      className="relative overflow-hidden bg-[#FFFFFF] border-y border-[#DFDBD0] py-16 sm:py-20"
    >
      {/* Continuous scroll-scrubbed archival index watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 top-1/2 font-serif text-[180px] sm:text-[240px] leading-none text-[#191714]/[0.065] will-change-transform"
        style={{ transform: `translate3d(0, calc(-50% + ${parallaxY}px), 0)` }}
      >
        01
      </span>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
              01 // PROGRESS OVER TIME
            </p>
            <h2 className="font-serif text-[32px] sm:text-[44px] leading-[1.1] text-[#191714]">
              {heading}
            </h2>
          </div>
          <div className="text-left sm:text-right">
            <p className="font-mono text-[12px] text-[#57534E] tabular-nums">
              DAY {dayPadded} · WK {weekPadded} · CURRENTLY ON{" "}
              <span className="text-[#C2450E] font-semibold">
                PHASE {String(currentPhase).padStart(2, "0")} /{" "}
                {String(totalPhases).padStart(2, "0")}
              </span>
            </p>
            <p className="font-mono text-[11px] text-[#57534E]/80 mt-0.5">
              Click any milestone node to zoom in
            </p>
          </div>
        </div>

        {/* Interactive Horizontal Chronology Timeline */}
        <div className="relative md:pt-8 mb-6 sm:mb-10">
          <p className="md:hidden font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E] mb-1">
            SWIPE PHASES ↔
          </p>
          {/* Desktop Background Hatched Track + Dual-Layer Progress Line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-[58px] left-[8%] right-[8%] h-[6px] bg-[#EFECE2] archival-hatch border border-[#DFDBD0] overflow-hidden"
          >
            {/* Preview trace to currently inspected future phase */}
            <div
              className="absolute inset-y-0 left-0 bg-[#B87A14]/45 transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: inView ? `${inspectedFillPct}%` : "0%" }}
            />
            {/* Solid progress fill up to actual current phase */}
            <div
              className="absolute inset-y-0 left-0 bg-[#C2450E] transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: inView ? `${Math.max(4, currentFillPct)}%` : "0%" }}
            />
          </div>

          {/* 5 Interactive Timeline Nodes (swipeable snap-rail on mobile, 5-col grid on md+) */}
          <div className="flex md:grid md:grid-cols-5 gap-3 sm:gap-4 relative z-10 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 pt-9 pb-2 md:mx-0 md:px-0 md:pt-0 md:pb-0">
            {phases.map((phase, idx) => {
              const isSelected = idx === selectedIdx;
              const isCurrent = phase.status === "active";

              return (
                <button
                  key={phase.code}
                  type="button"
                  data-cursor={isCurrent ? "CURRENT" : "ZOOM"}
                  onClick={() => setSelectedIdx(idx)}
                  className="group relative flex flex-col items-center text-center cursor-pointer focus:outline-none min-w-[132px] md:min-w-0 shrink-0 md:shrink snap-center"
                >
                  {/* Floating "CURRENT PHASE" pointer badge above the active phase */}
                  {isCurrent ? (
                    <span className="absolute -top-8 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 whitespace-nowrap bg-[#C2450E] text-[#FFFFFF] font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] px-2.5 py-0.5 border border-[#191714] ink-shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FFFFFF] animate-pulse" />
                      <span>CURRENT ↓</span>
                    </span>
                  ) : null}

                  {/* Node Marker */}
                  <div className="relative flex items-center justify-center mb-3">
                    {isCurrent || isSelected ? (
                      <span
                        aria-hidden="true"
                        className={`absolute inset-0 rounded-full animate-signal-ping ${
                          isCurrent ? "bg-[#C2450E]/35" : "bg-[#191714]/15"
                        }`}
                      />
                    ) : null}
                    <div
                      className={`relative w-[52px] h-[52px] rounded-full border-2 flex items-center justify-center font-mono text-[13px] font-semibold tabular-nums transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCurrent
                          ? `bg-[#C2450E] border-[#191714] text-[#FFFFFF] ink-shadow-sm ${
                              isSelected ? "scale-112" : "scale-105"
                            }`
                          : isSelected
                            ? "bg-[#191714] border-[#191714] text-[#FAF7F0] scale-110 ink-shadow-sm"
                            : "bg-[#FFFFFF] border-[#191714]/40 text-[#57534E] group-hover:border-[#191714] group-hover:text-[#191714] group-hover:-translate-y-1"
                      }`}
                    >
                      0{idx + 1}
                    </div>
                  </div>

                  {/* Node Label Plate */}
                  <div
                    className={`w-full px-2.5 py-2 border transition-all duration-200 ${
                      isCurrent
                        ? "bg-[#FBECE4] border-[#C2450E] border-t-2 ink-shadow-sm"
                        : isSelected
                          ? "bg-[#FAF7F0] border-[#191714] border-t-2 ink-shadow-sm"
                          : "bg-[#FFFFFF]/85 border-[#DFDBD0] group-hover:border-[#191714]/60 group-hover:bg-[#FAF7F0]/60"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.08em] ${
                          isCurrent
                            ? "text-[#C2450E] font-semibold"
                            : isSelected
                              ? "text-[#191714] font-semibold"
                              : "text-[#57534E]"
                        }`}
                      >
                        {phase.code}
                      </span>
                      {isCurrent ? (
                        <span className="font-mono text-[8.5px] font-semibold uppercase bg-[#C2450E] text-[#FFFFFF] px-1 py-[1px]">
                          NOW
                        </span>
                      ) : isSelected ? (
                        <span className="font-mono text-[8.5px] uppercase bg-[#191714] text-[#FAF7F0] px-1 py-[1px]">
                          VIEW
                        </span>
                      ) : null}
                    </div>
                    <p className="font-sans text-[12.5px] font-semibold text-[#191714] truncate">
                      {phase.shortLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Zoom-In Phase Inspector Card */}
        <DraftingSurface
          crosshairs
          tilt
          showCoords
          cursorTag={selectedPhase.code}
          className={`border-2 p-5 sm:p-8 ink-shadow-md transition-colors duration-300 ${
            isSelectedCurrent
              ? "bg-[#FAF7F0] border-[#C2450E]"
              : "bg-[#FAF7F0] border-[#191714]"
          }`}
        >
          <div
            key={selectedPhase.code}
            className="animate-phase-zoom grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left 7 cols: Phase Identity, Description & Staggered Topic Chips */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] bg-[#191714] text-[#FAF7F0] px-2.5 py-1 tabular-nums">
                  {selectedPhase.code} / 0{phases.length}
                </span>
                <span
                  className={`font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] px-2.5 py-1 ${
                    isSelectedCurrent
                      ? "bg-[#C2450E] text-[#FFFFFF]"
                      : "bg-[#EFECE2] text-[#57534E] border border-[#DFDBD0]"
                  }`}
                >
                  {isSelectedCurrent ? "● CURRENTLY HERE" : "UPCOMING MILESTONE"}
                </span>
                {!isSelectedCurrent ? (
                  <button
                    type="button"
                    data-cursor="BACK"
                    onClick={() => setSelectedIdx(currentIdx)}
                    className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#C2450E] hover:text-[#191714] underline underline-offset-2 cursor-pointer"
                  >
                    ↩ Back to Current (Phase 0{currentIdx + 1})
                  </button>
                ) : null}
              </div>

              <h3 className="font-serif text-[32px] sm:text-[42px] leading-[1.08] text-[#191714] mb-2">
                {selectedPhase.title}
              </h3>

              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#B87A14] mb-4">
                {selectedPhase.focus}
              </p>

              <p className="font-sans text-[15px] sm:text-[16px] leading-[25px] text-[#57534E] mb-6 max-w-2xl">
                {selectedPhase.description}
              </p>

              {/* Staggered Topic Chips */}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E] mb-2.5">
                  CORE MODULES &amp; STACK
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedPhase.topics.map((topic, tIdx) => (
                    <span
                      key={`${selectedPhase.code}-${topic}`}
                      style={{ animationDelay: `${tIdx * 45}ms` }}
                      className="animate-chip-pop font-mono text-[11.5px] text-[#191714] bg-[#FFFFFF] border border-[#191714]/35 px-3 py-1 rounded-full ink-shadow-sm hover:border-[#C2450E] hover:bg-[#FBECE4]"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 5 cols: Deliverables Panel + Prev / Next Phase Stepper */}
            <div className="lg:col-span-5 flex flex-col justify-between h-full">
              <div className="bg-[#FFFFFF] border border-[#191714] p-5 mb-5">
                <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-[#DFDBD0]">
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#C2450E] font-medium">
                    KEY OUTCOMES
                  </span>
                  <span className="font-mono text-[10.5px] text-[#57534E] tabular-nums">
                    0{selectedPhase.deliverables.length} TARGETS
                  </span>
                </div>
                <ul className="space-y-3">
                  {selectedPhase.deliverables.map((item, dIdx) => (
                    <li
                      key={`${selectedPhase.code}-del-${dIdx}`}
                      style={{ animationDelay: `${100 + dIdx * 65}ms` }}
                      className="animate-chip-pop flex items-start gap-2.5 font-sans text-[13.5px] leading-[20px] text-[#191714]"
                    >
                      <span className="font-mono text-[11px] text-[#C2450E] mt-0.5 shrink-0 tabular-nums">
                        0{dIdx + 1}
                      </span>
                      <span className="text-[#57534E]">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Phase Stepper Controls */}
              <div className="flex items-center justify-between gap-3">
                <ShadedButton
                  variant="secondary"
                  cursorTag="PREV"
                  onClick={() =>
                    setSelectedIdx((prev) => (prev > 0 ? prev - 1 : phases.length - 1))
                  }
                  className="px-4 py-2 text-[12px] font-mono uppercase"
                >
                  <span>← PREV PHASE</span>
                </ShadedButton>

                <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                  0{selectedIdx + 1} / 0{phases.length}
                </span>

                <ShadedButton
                  variant="primary"
                  cursorTag="NEXT"
                  onClick={() =>
                    setSelectedIdx((prev) => (prev < phases.length - 1 ? prev + 1 : 0))
                  }
                  className="px-4 py-2 text-[12px] font-mono uppercase"
                >
                  <span>NEXT PHASE →</span>
                </ShadedButton>
              </div>
            </div>
          </div>
        </DraftingSurface>
      </div>
    </section>
  );
}
