"use client";

import { MouseEvent, ReactNode, useRef, useState } from "react";

interface DraftingSurfaceProps {
  children: ReactNode;
  className?: string;
  crosshairs?: boolean;
  tilt?: boolean;
  showCoords?: boolean;
  cursorTag?: string;
  spotlightColor?: string;
}

export function DraftingSurface({
  children,
  className = "",
  crosshairs = true,
  tilt = false,
  showCoords = false,
  cursorTag,
  spotlightColor = "rgba(194, 69, 14, 0.085)",
}: DraftingSurfaceProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [pos, setPos] = useState({ px: 0, py: 0, nx: 0, ny: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const py = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
    const nx = (px / rect.width) * 2 - 1;
    const ny = (py / rect.height) * 2 - 1;
    setPos({ px, py, nx, ny });
    setHovering(true);
  };

  const handleMouseLeave = () => {
    setHovering(false);
    setPos({ px: 0, py: 0, nx: 0, ny: 0 });
  };

  const tiltTransform =
    tilt && hovering
      ? `perspective(1000px) rotateX(${(-pos.ny * 2.2).toFixed(2)}deg) rotateY(${(
          pos.nx * 2.2
        ).toFixed(2)}deg)`
      : "perspective(1000px) rotateX(0deg) rotateY(0deg)";

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor={cursorTag}
      data-card-surface="true"
      className={`relative overflow-hidden transition-transform duration-300 ease-out will-change-transform ${className}`}
      style={tilt ? { transform: tiltTransform } : undefined}
    >
      {/* Warm Cursor-Following Archival Shading Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
        style={{
          opacity: hovering ? 1 : 0,
          background: `radial-gradient(320px circle at ${pos.px}px ${pos.py}px, ${spotlightColor}, transparent 72%)`,
        }}
      />

      {/* Subtle Drafting Crosshairs (desktop pointer only) */}
      {crosshairs ? (
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-0 z-10 transition-opacity duration-200"
          style={{ opacity: hovering ? 1 : 0 }}
        >
          <div
            className="absolute top-0 bottom-0 w-px bg-[#191714]/10"
            style={{ transform: `translate3d(${pos.px}px, 0, 0)` }}
          />
          <div
            className="absolute left-0 right-0 h-px bg-[#191714]/10"
            style={{ transform: `translate3d(0, ${pos.py}px, 0)` }}
          />
          <div
            className="absolute w-2 h-2 -ml-1 -mt-1 border border-[#C2450E]/80"
            style={{ transform: `translate3d(${pos.px}px, ${pos.py}px, 0)` }}
          />
        </div>
      ) : null}

      {/* Optional Live Local Coordinate Stamp (desktop pointer only) */}
      {showCoords ? (
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute bottom-2 right-2.5 z-20 font-mono text-[9.5px] text-[#57534E]/80 tabular-nums transition-opacity duration-200"
          style={{ opacity: hovering ? 1 : 0 }}
        >
          {String(Math.round(pos.px)).padStart(3, "0")},{" "}
          {String(Math.round(pos.py)).padStart(3, "0")}
        </div>
      ) : null}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
