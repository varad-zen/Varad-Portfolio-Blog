"use client";

import { MouseEvent, useEffect, useState } from "react";

const SECTIONS = [
  { id: "top", code: "00", label: "INDEX" },
  { id: "progress", code: "01", label: "PROGRESS" },
  { id: "projects", code: "02", label: "LEDGER" },
  { id: "vlogs", code: "03", label: "TAPE" },
  { id: "contact", code: "04", label: "STACK" },
];

const HEADER_OFFSET = 72;

export function ChronologyRail() {
  const [activeId, setActiveId] = useState("top");

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const viewportTrigger = scrollTop + window.innerHeight * 0.32;

      // If near the very bottom of the page, highlight the last section (STACK)
      if (
        window.innerHeight + scrollTop >=
        document.documentElement.scrollHeight - 40
      ) {
        setActiveId("contact");
        return;
      }

      let current = "top";
      for (const sec of SECTIONS) {
        if (sec.id === "top") continue;
        const el = document.getElementById(sec.id);
        if (el) {
          const elTop = el.getBoundingClientRect().top + scrollTop;
          if (elTop <= viewportTrigger) {
            current = sec.id;
          }
        }
      }
      setActiveId(current);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleJump = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setActiveId(id);

    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const el = document.getElementById(id);
    if (!el) return;
    const targetY = Math.max(
      0,
      el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET
    );
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  return (
    <aside
      aria-label="Section chronology"
      className="fixed left-4 top-1/2 -translate-y-1/2 z-40 hidden 2xl:flex flex-col gap-1 select-none"
    >
      {SECTIONS.map((sec) => {
        const isActive = activeId === sec.id;
        return (
          <a
            key={sec.id}
            href={sec.id === "top" ? "#top" : `#${sec.id}`}
            onClick={(e) => handleJump(e, sec.id)}
            data-cursor="JUMP"
            className="group flex items-center gap-2 py-1.5 pr-3 font-mono text-[10px] tracking-[0.08em] transition-all cursor-pointer"
          >
            <span
              className={`h-[1.5px] transition-all duration-300 ${
                isActive
                  ? "w-6 bg-[#C2450E]"
                  : "w-3 bg-[#191714]/35 group-hover:w-5 group-hover:bg-[#191714]"
              }`}
            />
            <span
              className={`tabular-nums transition-colors ${
                isActive
                  ? "text-[#C2450E] font-semibold"
                  : "text-[#57534E]/80 group-hover:text-[#191714]"
              }`}
            >
              {sec.code} {isActive ? `// ${sec.label}` : ""}
            </span>
          </a>
        );
      })}
    </aside>
  );
}
