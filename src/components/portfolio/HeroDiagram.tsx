"use client";

import { MouseEvent, useRef, useState } from "react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";

interface HeroDiagramProps {
  latestWeek: number;
  latestTitle?: string;
}

export function HeroDiagram({ latestWeek, latestTitle }: HeroDiagramProps) {
  const { brand } = PORTFOLIO_CONFIG;
  const weekLabel = `WK ${String(latestWeek).padStart(2, "0")}`;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [pointer, setPointer] = useState({ nx: 0, ny: 0, px: 0, py: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    const nx = (px / rect.width) * 2 - 1; // -1 to 1
    const ny = (py / rect.height) * 2 - 1; // -1 to 1
    setPointer({ nx, ny, px, py });
    setHovering(true);
  };

  const handleMouseLeave = () => {
    setHovering(false);
    setPointer({ nx: 0, ny: 0, px: 0, py: 0 });
  };

  return (
    <div
      ref={frameRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="TRACE"
      className="relative aspect-square w-full max-w-[460px] ml-auto bg-[#FFFFFF] border-2 border-[#191714] overflow-hidden select-none group"
    >
      {/* Interactive Drafting Crosshairs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-200"
        style={{ opacity: hovering ? 1 : 0 }}
      >
        <div
          className="absolute top-0 bottom-0 w-px bg-[#191714]/15"
          style={{ transform: `translate3d(${pointer.px}px, 0, 0)` }}
        />
        <div
          className="absolute left-0 right-0 h-px bg-[#191714]/15"
          style={{ transform: `translate3d(0, ${pointer.py}px, 0)` }}
        />
        <div
          className="absolute w-2.5 h-2.5 -ml-[5px] -mt-[5px] border border-[#C2450E]"
          style={{ transform: `translate3d(${pointer.px}px, ${pointer.py}px, 0)` }}
        />
      </div>

      {/* Top-right Burnt Tangerine geometric circle (parallax layer 1) */}
      <div
        aria-hidden="true"
        className="absolute -top-14 -right-14 w-56 h-56 rounded-full bg-[#C2450E] transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `translate3d(${pointer.nx * -12}px, ${pointer.ny * -12}px, 0)`,
        }}
      />

      {/* Bottom-left hatched Warm Sand block (parallax layer 2) */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-[34%] h-[36%] bg-[#EFECE2] archival-hatch border-t border-r border-[#DFDBD0] transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `translate3d(${pointer.nx * 5}px, ${pointer.ny * 5}px, 0)`,
        }}
      />

      {/* Inline SVG Branching Timeline (parallax layer 3 + draw-in animation) */}
      <svg
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full pointer-events-none transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `translate3d(${pointer.nx * -5}px, ${pointer.ny * -5}px, 0)`,
        }}
        aria-hidden="true"
      >
        {/* Dashed Espresso Ink trunk */}
        <line
          x1="28"
          y1="292"
          x2="372"
          y2="292"
          stroke="#191714"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Primary Burnt Tangerine Bezier branch */}
        <path
          d="M 48 292 C 120 292, 160 220, 215 170 C 260 128, 305 110, 358 106"
          stroke="#C2450E"
          strokeWidth="2.25"
          strokeLinecap="round"
          className="animate-draw-branch"
        />

        {/* Secondary Archival Ochre Bezier branch */}
        <path
          d="M 118 292 C 175 292, 200 182, 255 128 C 288 96, 322 86, 366 86"
          stroke="#B87A14"
          strokeWidth="1.5"
          strokeLinecap="round"
          className="animate-draw-branch-delayed"
        />

        {/* Subtle vertical registration ticks */}
        <line x1="118" y1="284" x2="118" y2="300" stroke="#191714" strokeWidth="1" />
        <line x1="255" y1="286" x2="255" y2="298" stroke="#191714" strokeWidth="1" />

        {/* Branch Nodes */}
        <circle cx="48" cy="292" r="5" fill="#191714" />
        <circle cx="118" cy="292" r="4" fill="#FAF7F0" stroke="#191714" strokeWidth="1.5" />
        <circle cx="215" cy="170" r="4.5" fill="#C2450E" />
        <circle cx="318" cy="109" r="3.5" fill="#B87A14" />
      </svg>

      {/* Top Monospace Stamps */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5">
        <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#57534E] tabular-nums">
          {hovering
            ? `POS // ${String(Math.round(pointer.px)).padStart(3, "0")},${String(Math.round(pointer.py)).padStart(3, "0")}`
            : brand.fileStamp}
        </span>
        <span className="font-mono text-[11px] font-medium tracking-[0.06em] bg-[#FAF7F0] text-[#191714] px-2 py-0.5 border border-[#191714] tabular-nums">
          {brand.fpsStamp}
        </span>
      </div>

      {/* Central Timeline Card (foreground parallax layer) */}
      <div
        className="relative z-10 mx-4 mt-14 sm:mt-20 bg-[#FFFFFF] border border-[#191714] px-4 py-4 transition-transform duration-300 ease-out will-change-transform"
        style={{
          transform: `translate3d(${pointer.nx * 7}px, ${pointer.ny * 7}px, 0)`,
        }}
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[10px] tracking-[0.08em] text-[#57534E] uppercase">
            TIMELINE // STABLE
          </span>
          <span className="font-mono text-[10px] font-medium bg-[#C2450E] text-[#FFFFFF] px-2 py-0.5 tabular-nums">
            {weekLabel}
          </span>
        </div>
        <p className="font-serif text-[23px] sm:text-[26px] leading-[1.15] text-[#191714] truncate">
          {latestTitle || brand.heroDiagramTitle}
        </p>
        <p className="font-mono text-[11px] text-[#57534E] mt-2 tracking-[0.04em] tabular-nums">
          {brand.heroDiagramMeta}
        </p>
      </div>

      {/* Bottom Monospace Stamps */}
      <div className="absolute bottom-3.5 left-4 right-4 z-10 flex items-center justify-between">
        <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-[#191714]">
          {brand.deptStamp}
        </span>
        <span className="font-mono text-[10px] font-medium tracking-[0.08em] text-[#57534E] flex items-center gap-1.5">
          VERIFIED
          <span className="relative inline-flex items-center justify-center w-2.5 h-2.5">
            <span className="absolute inset-0 rounded-full bg-[#C2450E] animate-signal-ping" />
            <span className="relative inline-block w-2 h-2 rounded-full bg-[#C2450E]" />
          </span>
        </span>
      </div>
    </div>
  );
}
