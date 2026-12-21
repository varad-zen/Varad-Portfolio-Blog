"use client";

import { useEffect, useState } from "react";

interface ScrollTickerProps {
  dayPadded: string;
  weekPadded: string;
  activePhaseLabel: string;
  pills: string[];
}

export function ScrollTicker({
  dayPadded,
  weekPadded,
  activePhaseLabel,
  pills,
}: ScrollTickerProps) {
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onScroll = () => {
      setShiftX(-(window.scrollY * 0.28) % 600);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const baseItems = [
    `DAY ${dayPadded} · WEEK ${weekPadded} // STUDIO LOG`,
    activePhaseLabel,
    ...pills,
  ];
  const entries = [...baseItems, ...baseItems];

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden border-t border-[#DFDBD0] bg-[#EFECE2]/70 py-2.5 select-none"
    >
      <div
        className="flex items-center gap-6 whitespace-nowrap will-change-transform"
        style={{ transform: `translate3d(${shiftX}px, 0, 0)` }}
      >
        {entries.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-6 font-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E]"
          >
            <span>{item}</span>
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C2450E]" />
          </span>
        ))}
      </div>
    </div>
  );
}
