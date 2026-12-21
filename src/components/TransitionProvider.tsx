"use client";

import {
  createContext,
  CSSProperties,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";

export type TransitionMode = "to-dark" | "to-paper";

interface TransitionContextValue {
  navigateWithTransition: (
    href: string,
    origin: { x: number; y: number },
    mode: TransitionMode
  ) => void;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error("usePageTransition must be used within TransitionProvider");
  }
  return ctx;
}

interface OverlayState {
  phase: "idle" | "expanding" | "holding" | "fading";
  mode: TransitionMode;
  x: number;
  y: number;
  expanded: boolean;
  fromPath: string;
}

const GRAIN_SVG_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [overlay, setOverlay] = useState<OverlayState>({
    phase: "idle",
    mode: "to-dark",
    x: 0,
    y: 0,
    expanded: false,
    fromPath: "",
  });

  const pushTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const cleanupTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (pushTimerRef.current) window.clearTimeout(pushTimerRef.current);
    if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
    if (cleanupTimerRef.current) window.clearTimeout(cleanupTimerRef.current);
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // When the destination route mounts, gently dissolve the grainy veil
  useEffect(() => {
    if (
      (overlay.phase === "holding" || overlay.phase === "expanding") &&
      pathname !== overlay.fromPath
    ) {
      if (fadeTimerRef.current) window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = window.setTimeout(() => {
        setOverlay((prev) => ({ ...prev, phase: "fading" }));
        cleanupTimerRef.current = window.setTimeout(() => {
          setOverlay((prev) => ({ ...prev, phase: "idle", expanded: false }));
        }, 760);
      }, 140);
    }
  }, [pathname, overlay.phase, overlay.fromPath]);

  const navigateWithTransition = useCallback(
    (href: string, origin: { x: number; y: number }, mode: TransitionMode) => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (reducedMotion) {
        router.push(href);
        return;
      }

      clearTimers();

      setOverlay({
        phase: "expanding",
        mode,
        x: origin.x,
        y: origin.y,
        expanded: false,
        fromPath: pathname,
      });

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setOverlay((prev) => ({
            ...prev,
            expanded: true,
          }));
        });
      });

      // Navigate once the feathered radial wash covers the entire viewport
      pushTimerRef.current = window.setTimeout(() => {
        setOverlay((prev) => ({ ...prev, phase: "holding" }));
        router.push(href);
        router.refresh();

        // Safety fallback if route doesn't change
        fadeTimerRef.current = window.setTimeout(() => {
          setOverlay((prev) =>
            prev.phase === "holding" ? { ...prev, phase: "fading" } : prev
          );
          cleanupTimerRef.current = window.setTimeout(() => {
            setOverlay((prev) => ({ ...prev, phase: "idle", expanded: false }));
          }, 760);
        }, 1400);
      }, 1180);
    },
    [pathname, router]
  );

  const isVisible = overlay.phase !== "idle";
  const isDark = overlay.mode === "to-dark";
  const isFading = overlay.phase === "fading";

  // Viewport-sized feathered radial mask driven by animated @property --iris-r
  const featheredMask = `radial-gradient(circle at ${overlay.x}px ${overlay.y}px, #000 calc(var(--iris-r) - 22vmax), rgba(0, 0, 0, 0.72) calc(var(--iris-r) - 8vmax), transparent calc(var(--iris-r) + 8vmax))`;

  const wrapperStyle: CSSProperties & { "--iris-r"?: string } = {
    "--iris-r": overlay.expanded ? "175vmax" : "0vmax",
    opacity: isFading ? 0 : 1,
    transition: isFading
      ? "opacity 720ms cubic-bezier(0.25, 0.85, 0.35, 1)"
      : "--iris-r 1350ms cubic-bezier(0.25, 0.85, 0.35, 1)",
    maskImage: featheredMask,
    WebkitMaskImage: featheredMask,
  };

  return (
    <TransitionContext.Provider value={{ navigateWithTransition }}>
      {children}

      {isVisible ? (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[200] pointer-events-none ${
            isDark ? "stark-drafting-grid" : "paper-dot-grid"
          }`}
          style={wrapperStyle}
        >
          {/* Fine Analog Film Grain Texture inside the feathered wash */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: GRAIN_SVG_URI,
              backgroundRepeat: "repeat",
              backgroundSize: "160px 160px",
              mixBlendMode: isDark ? "screen" : "multiply",
              opacity: isDark ? 0.18 : 0.12,
            }}
          />
        </div>
      ) : null}
    </TransitionContext.Provider>
  );
}
