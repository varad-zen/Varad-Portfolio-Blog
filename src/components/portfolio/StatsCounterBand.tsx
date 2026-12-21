"use client";

import { useEffect, useRef, useState } from "react";

interface StatsCounterBandProps {
  days: number;
  weeks: number;
  vlogsCount: number;
  projectsCount: number;
}

export function StatsCounterBand({
  days,
  weeks,
  vlogsCount,
  projectsCount,
}: StatsCounterBandProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  const items = [
    { label: "DAYS", target: days, startFrom: Math.max(88, days + 60) },
    { label: "WEEKS", target: weeks, startFrom: Math.max(64, weeks + 50) },
    { label: "VLOGS & NOTES", target: vlogsCount, startFrom: Math.max(76, vlogsCount + 55) },
    { label: "PROJECTS & REELS", target: projectsCount, startFrom: Math.max(54, projectsCount + 45) },
  ];

  const [counts, setCounts] = useState<number[]>(items.map((i) => i.startFrom));
  const [locked, setLocked] = useState<boolean[]>([false, false, false, false]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      setCounts([days, weeks, vlogsCount, projectsCount]);
      setLocked([true, true, true, true]);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [days, weeks, vlogsCount, projectsCount]);

  useEffect(() => {
    if (!inView) return;

    const targets = [days, weeks, vlogsCount, projectsCount];
    const startValues = [
      Math.max(88, days + 60),
      Math.max(64, weeks + 50),
      Math.max(76, vlogsCount + 55),
      Math.max(54, projectsCount + 45),
    ];
    const delays = [0, 75, 150, 225];
    const duration = 1000;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      let allDone = true;
      const nextCounts = [0, 0, 0, 0];
      const nextLocked = [false, false, false, false];

      for (let i = 0; i < 4; i++) {
        const elapsed = now - startTime - delays[i];
        if (elapsed <= 0) {
          nextCounts[i] = startValues[i];
          allDone = false;
        } else if (elapsed >= duration) {
          nextCounts[i] = targets[i];
          nextLocked[i] = true;
        } else {
          const t = elapsed / duration;
          const eased = 1 - Math.pow(1 - t, 4);
          nextCounts[i] = Math.round(
            startValues[i] - (startValues[i] - targets[i]) * eased
          );
          allDone = false;
        }
      }

      setCounts(nextCounts);
      setLocked(nextLocked);

      if (!allDone) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, days, weeks, vlogsCount, projectsCount]);

  return (
    <section
      ref={sectionRef}
      aria-label="Journey counters"
      className="bg-[#EFECE2]/55 border-t border-[#DFDBD0]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#DFDBD0]">
          {items.map((item, idx) => (
            <div
              key={item.label}
              className={`py-3 sm:py-3.5 px-3 sm:px-5 flex items-baseline justify-start gap-2 ${
                idx % 2 === 1 ? "border-l border-[#DFDBD0] sm:border-l-0" : ""
              }`}
            >
              <span
                className={`font-serif text-[26px] sm:text-[30px] leading-none tabular-nums transition-colors duration-300 ${
                  locked[idx] ? "text-[#191714]" : "text-[#C2450E]"
                }`}
              >
                {String(counts[idx]).padStart(2, "0")}
              </span>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#57534E]">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
