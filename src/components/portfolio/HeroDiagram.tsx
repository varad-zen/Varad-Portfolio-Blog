import { PORTFOLIO_CONFIG } from "@/data/portfolio";

interface HeroDiagramProps {
  latestWeek: number;
  latestTitle?: string;
}

export function HeroDiagram({ latestWeek, latestTitle }: HeroDiagramProps) {
  const { brand } = PORTFOLIO_CONFIG;
  const weekLabel = `WK ${String(latestWeek).padStart(2, "0")}`;

  return (
    <div className="relative aspect-square w-full max-w-[460px] ml-auto bg-[#FFFFFF] border-2 border-[#191714] overflow-hidden select-none">
      {/* Top-right Burnt Tangerine geometric circle */}
      <div
        aria-hidden="true"
        className="absolute -top-14 -right-14 w-56 h-56 rounded-full bg-[#C2450E]"
      />

      {/* Bottom-left hatched Warm Sand block */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-[34%] h-[36%] bg-[#EFECE2] archival-hatch border-t border-r border-[#DFDBD0]"
      />

      {/* Inline SVG Branching Timeline */}
      <svg
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 w-full h-full pointer-events-none"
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
        />

        {/* Secondary Archival Ochre Bezier branch */}
        <path
          d="M 118 292 C 175 292, 200 182, 255 128 C 288 96, 322 86, 366 86"
          stroke="#B87A14"
          strokeWidth="1.5"
          strokeLinecap="round"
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
          {brand.fileStamp}
        </span>
        <span className="font-mono text-[11px] font-medium tracking-[0.06em] bg-[#FAF7F0] text-[#191714] px-2 py-0.5 border border-[#191714] tabular-nums">
          {brand.fpsStamp}
        </span>
      </div>

      {/* Central Timeline Card */}
      <div className="relative z-10 mx-4 mt-14 sm:mt-20 bg-[#FFFFFF] border border-[#191714] px-4 py-4">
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
          <span className="inline-block w-2 h-2 rounded-full bg-[#C2450E]" />
        </span>
      </div>
    </div>
  );
}
