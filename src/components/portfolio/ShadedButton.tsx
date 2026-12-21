"use client";

import { MouseEvent, ReactNode, useRef, useState } from "react";
import Link from "next/link";
import {
  TransitionMode,
  usePageTransition,
} from "@/components/TransitionProvider";

interface ShadedButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "dark";
  cursorTag?: string;
  external?: boolean;
  transitionMode?: TransitionMode;
  className?: string;
}

export function ShadedButton({
  children,
  href,
  onClick,
  variant = "primary",
  cursorTag,
  external = false,
  transitionMode,
  className = "",
}: ShadedButtonProps) {
  const { navigateWithTransition } = usePageTransition();
  const ref = useRef<HTMLElement | null>(null);
  const [hovering, setHovering] = useState(false);
  const [spot, setSpot] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setHovering(true);
  };

  const handleMouseLeave = () => {
    setHovering(false);
  };

  const variantClasses =
    variant === "primary"
      ? "bg-[#C2450E] text-[#FFFFFF] border border-[#191714] ink-shadow-md"
      : variant === "dark"
        ? "bg-[#191714] text-[#FFFFFF] border border-[#191714] ink-shadow-accent"
        : "bg-[#FFFFFF] text-[#191714] border border-[#191714] ink-shadow-md hover:bg-[#FAF7F0]";

  const sheenColor =
    variant === "secondary"
      ? "rgba(194, 69, 14, 0.14)"
      : "rgba(255, 255, 255, 0.24)";

  const baseClasses = `relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold cursor-pointer select-none ${variantClasses} ${className}`;

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: hovering ? 1 : 0,
          background: `radial-gradient(120px circle at ${spot.x}px ${spot.y}px, ${sheenColor}, transparent 70%)`,
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );

  if (href) {
    if (href.startsWith("/") && !external) {
      return (
        <Link
          ref={ref as React.RefObject<HTMLAnchorElement>}
          href={href}
          data-cursor={cursorTag}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={(e) => {
            if (transitionMode) {
              e.preventDefault();
              navigateWithTransition(
                href,
                { x: e.clientX, y: e.clientY },
                transitionMode
              );
            }
          }}
          className={baseClasses}
        >
          {innerContent}
        </Link>
      );
    }

    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        data-cursor={cursorTag}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={baseClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type="button"
      onClick={onClick}
      data-cursor={cursorTag}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={baseClasses}
    >
      {innerContent}
    </button>
  );
}
