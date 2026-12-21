"use client";

import {
  createContext,
  CSSProperties,
  MouseEvent,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

export type PublicTheme = "light" | "dark";

interface PublicThemeContextValue {
  theme: PublicTheme;
  toggleTheme: (origin?: { x: number; y: number }) => void;
}

const PublicThemeContext = createContext<PublicThemeContextValue>({
  theme: "light",
  toggleTheme: () => {},
});

export function usePublicTheme() {
  return useContext(PublicThemeContext);
}

const STORAGE_KEY = "varad-public-theme";
const GRAIN_SVG_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

interface WashState {
  phase: "idle" | "expanding" | "fading";
  targetTheme: PublicTheme;
  x: number;
  y: number;
  expanded: boolean;
}

export function PublicThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<PublicTheme>("light");
  const [wash, setWash] = useState<WashState>({
    phase: "idle",
    targetTheme: "dark",
    x: 0,
    y: 0,
    expanded: false,
  });

  const swapTimerRef = useRef<number | null>(null);
  const cleanupTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        setTheme(saved);
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (cleanupTimerRef.current) window.clearTimeout(cleanupTimerRef.current);
    };
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const nextTheme: PublicTheme = theme === "light" ? "dark" : "light";
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      try {
        window.localStorage.setItem(STORAGE_KEY, nextTheme);
      } catch {
        // ignore storage errors
      }

      if (reducedMotion || !origin) {
        setTheme(nextTheme);
        return;
      }

      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (cleanupTimerRef.current) window.clearTimeout(cleanupTimerRef.current);

      setWash({
        phase: "expanding",
        targetTheme: nextTheme,
        x: origin.x,
        y: origin.y,
        expanded: false,
      });

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setWash((prev) => ({ ...prev, expanded: true }));
        });
      });

      // Flip the underlying public theme once the grainy wash covers the screen
      swapTimerRef.current = window.setTimeout(() => {
        setTheme(nextTheme);
        setWash((prev) => ({ ...prev, phase: "fading" }));
        cleanupTimerRef.current = window.setTimeout(() => {
          setWash((prev) => ({ ...prev, phase: "idle", expanded: false }));
        }, 560);
      }, 620);
    },
    [theme]
  );

  const isVisible = wash.phase !== "idle";
  const toDark = wash.targetTheme === "dark";
  const isFading = wash.phase === "fading";

  const featheredMask = `radial-gradient(circle at ${wash.x}px ${wash.y}px, #000 calc(var(--iris-r) - 22vmax), rgba(0, 0, 0, 0.72) calc(var(--iris-r) - 8vmax), transparent calc(var(--iris-r) + 8vmax))`;

  const washStyle: CSSProperties & { "--iris-r"?: string } = {
    "--iris-r": wash.expanded ? "175vmax" : "0vmax",
    opacity: isFading ? 0 : 1,
    transition: isFading
      ? "opacity 520ms cubic-bezier(0.25, 0.85, 0.35, 1)"
      : "--iris-r 760ms cubic-bezier(0.25, 0.85, 0.35, 1)",
    maskImage: featheredMask,
    WebkitMaskImage: featheredMask,
  };

  return (
    <PublicThemeContext.Provider value={{ theme, toggleTheme }}>
      <div
        id="top"
        data-theme={theme}
        className="public-site min-h-screen paper-dot-grid text-[#191714] transition-colors duration-300"
      >
        {children}
      </div>

      {isVisible ? (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[190] pointer-events-none ${
            toDark ? "stark-drafting-grid" : "paper-dot-grid"
          }`}
          style={washStyle}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: GRAIN_SVG_URI,
              backgroundRepeat: "repeat",
              backgroundSize: "160px 160px",
              mixBlendMode: toDark ? "screen" : "multiply",
              opacity: toDark ? 0.16 : 0.1,
            }}
          />
        </div>
      ) : null}
    </PublicThemeContext.Provider>
  );
}

export function ThemeToggle() {
  const { theme, toggleTheme } = usePublicTheme();
  const isDark = theme === "dark";

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    toggleTheme({ x: e.clientX, y: e.clientY });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isDark ? "Switch to light paper theme" : "Switch to dark theme"}
      title={isDark ? "Switch to archival paper" : "Switch to dark mode"}
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 border border-[#191714] bg-[#FFFFFF] text-[#191714] font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ink-shadow-sm cursor-pointer select-none"
    >
      <span
        aria-hidden="true"
        className={`w-2 h-2 rounded-full transition-colors ${
          isDark ? "bg-[#E5A93C]" : "bg-[#C2450E]"
        }`}
      />
      <span className="hidden sm:inline">{isDark ? "PAPER" : "DARK"}</span>
      <span className="sm:hidden">{isDark ? "☀" : "☾"}</span>
    </button>
  );
}
