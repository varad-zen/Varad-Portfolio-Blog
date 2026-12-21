"use client";

import { useEffect, useRef, useState } from "react";

export function CursorInstrument() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inCard, setInCard] = useState(false);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isPointer, setIsPointer] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    let lastCoordUpdate = 0;

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const now = performance.now();
      if (now - lastCoordUpdate > 45) {
        lastCoordUpdate = now;
        setCoords({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
      }

      const target = e.target as HTMLElement | null;
      const insideCard = Boolean(target?.closest("[data-card-surface]"));
      setInCard(insideCard);

      const interactive = target?.closest<HTMLElement>(
        "[data-cursor], a, button, [role='button']"
      );

      if (interactive && insideCard) {
        setIsPointer(true);
        const customLabel = interactive.getAttribute("data-cursor");
        setCursorLabel(customLabel || null);
      } else {
        setIsPointer(false);
        setCursorLabel(null);
      }
    };

    const onMouseLeave = () => setVisible(false);
    const onMouseDown = () => setIsPressed(true);
    const onMouseUp = () => setIsPressed(false);

    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) {
        setScrollPct(0);
      } else {
        setScrollPct(Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
      }
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      {/* Top Scroll Progress Tape */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-transparent"
      >
        <div
          className="h-full bg-[#C2450E] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {enabled ? (
        <>
          {/* Outer Smooth Drafting Ring (visible only inside cards/surfaces) */}
          <div
            ref={ringRef}
            aria-hidden="true"
            className="fixed top-0 left-0 z-[60] pointer-events-none hidden md:block transition-opacity duration-200"
            style={{ opacity: visible && inCard ? 1 : 0 }}
          >
            <div
              className={`-translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-200 ease-out flex items-center justify-center ${
                isPressed
                  ? "w-7 h-7 border-[#C2450E] bg-[#C2450E]/15"
                  : isPointer
                    ? "w-10 h-10 border-[#C2450E] bg-[#C2450E]/8"
                    : "w-7 h-7 border-[#191714]/45 bg-transparent"
              }`}
            />
            {cursorLabel ? (
              <span className="absolute left-6 -top-2.5 bg-[#191714] text-[#FAF7F0] font-mono text-[9.5px] uppercase tracking-[0.08em] px-1.5 py-0.5 whitespace-nowrap border border-[#C2450E]">
                {cursorLabel}
              </span>
            ) : null}
          </div>

          {/* Crisp Instant Center Pip (visible only inside cards/surfaces) */}
          <div
            ref={dotRef}
            aria-hidden="true"
            className="fixed top-0 left-0 z-[60] pointer-events-none hidden md:block transition-opacity duration-200"
            style={{ opacity: visible && inCard ? 1 : 0 }}
          >
            <div
              className={`-translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-150 ${
                isPointer
                  ? "w-1.5 h-1.5 bg-[#C2450E]"
                  : "w-1 h-1 bg-[#191714]"
              }`}
            />
          </div>

          {/* Subtle Archival Coordinate HUD (bottom-right) */}
          <div
            aria-hidden="true"
            className="fixed bottom-4 right-4 z-40 hidden lg:flex items-center gap-2.5 bg-[#FAF7F0]/90 backdrop-blur-xs border border-[#DFDBD0] px-2.5 py-1 font-mono text-[10px] text-[#57534E] tabular-nums pointer-events-none select-none"
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C2450E]" />
            <span>
              X:{String(coords.x).padStart(4, "0")} · Y:{String(coords.y).padStart(4, "0")}
            </span>
            <span className="text-[#DFDBD0]">|</span>
            <span>TAPE {String(scrollPct).padStart(2, "0")}%</span>
          </div>
        </>
      ) : null}
    </>
  );
}
