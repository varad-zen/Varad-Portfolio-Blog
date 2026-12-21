"use client";

import { useEffect, useRef, useState } from "react";
import { Post } from "@/types/database";
import { formatPostDate, getEmbedUrl } from "@/lib/video";
import { MarkdownPaper } from "@/components/MarkdownPaper";
import { DraftingSurface } from "@/components/portfolio/DraftingSurface";
import { ShadedButton } from "@/components/portfolio/ShadedButton";

interface StudioTapeProps {
  posts: Post[];
}

export function StudioTape({ posts }: StudioTapeProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const featuredPost = posts.find((p) => p.is_featured) ?? posts[0] ?? null;
  const remainingPosts = posts.filter((p) => p.id !== featuredPost?.id);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>(() =>
    featuredPost ? { [featuredPost.id]: true } : {}
  );
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const centerDelta = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      setParallaxY(Math.max(-32, Math.min(32, centerDelta * 40)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedPostIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (posts.length === 0) {
    return (
      <section id="vlogs" className="bg-[#FFFFFF] border-t border-[#DFDBD0] py-16 sm:py-20">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
            03 // TIMECODED VLOGS &amp; ESSAYS
          </p>
          <h2 className="font-serif text-[32px] sm:text-[44px] leading-[1.1] text-[#191714] mb-6">
            The studio tape
          </h2>
          <div className="border border-[#DFDBD0] bg-[#FAF7F0] p-6 font-mono text-[13px] text-[#57534E]">
            No published logs on tape yet. Open VARAD_OS // ADMIN to publish your first entry.
          </div>
        </div>
      </section>
    );
  }

  const featuredChapters = Array.isArray(featuredPost?.chapters)
    ? featuredPost.chapters
    : [];
  const currentChapter = featuredChapters[activeChapterIdx] ?? null;
  const playheadPercent =
    featuredChapters.length > 0
      ? Math.round(((activeChapterIdx + 1) / featuredChapters.length) * 100)
      : 100;
  const featuredEmbedUrl = getEmbedUrl(
    featuredPost?.video_url,
    currentChapter?.seconds ?? 0
  );

  return (
    <section
      ref={sectionRef}
      id="vlogs"
      className="relative overflow-hidden bg-[#FFFFFF] border-t border-[#DFDBD0] py-16 sm:py-20"
    >
      {/* Continuous scroll-scrubbed archival index watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 top-28 font-serif text-[180px] sm:text-[240px] leading-none text-[#191714]/[0.035] will-change-transform"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0)` }}
      >
        03
      </span>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-6 border-b border-[#191714]">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
              03 // TIMECODED VLOGS &amp; ESSAYS
            </p>
            <h2 className="font-serif text-[32px] sm:text-[44px] leading-[1.1] text-[#191714]">
              The studio tape
            </h2>
          </div>
          <p className="font-mono text-[12px] text-[#57534E]">
            Play chapters inline or expand Markdown notes
          </p>
        </div>

        {/* Featured Entry Row */}
        {featuredPost ? (
          <article className="py-8 border-b border-[#DFDBD0]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] font-medium uppercase bg-[#C2450E] text-[#FFFFFF] px-2.5 py-0.5 tabular-nums">
                  WK {String(featuredPost.week_number).padStart(2, "0")} · {featuredPost.type}
                </span>
                <span className="font-mono text-[12px] text-[#57534E] tabular-nums">
                  {formatPostDate(featuredPost.published_at)}
                  {featuredPost.duration ? ` · ${featuredPost.duration}` : ""}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {featuredEmbedUrl ? (
                  <ShadedButton
                    variant="primary"
                    cursorTag="PLAY"
                    onClick={() => setShowVideoPlayer((prev) => !prev)}
                    className="px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.05em]"
                  >
                    <span>
                      {showVideoPlayer ? "HIDE VIDEO ▲" : "WATCH VLOG ▶"}
                    </span>
                  </ShadedButton>
                ) : null}
                <ShadedButton
                  variant="secondary"
                  cursorTag="NOTES"
                  onClick={() => toggleExpand(featuredPost.id)}
                  className="px-3.5 py-1.5 text-[11px] font-mono uppercase tracking-[0.05em]"
                >
                  <span>
                    {expandedPostIds[featuredPost.id]
                      ? "HIDE NOTES ⌃"
                      : "READ NOTES ⌄"}
                  </span>
                </ShadedButton>
              </div>
            </div>

            <h3 className="font-serif text-[30px] sm:text-[36px] leading-[1.15] text-[#191714] mb-5">
              {featuredPost.title}
            </h3>

            {/* Interactive Drafting Chapter Scrubber Deck */}
            {featuredChapters.length > 0 ? (
              <DraftingSurface
                crosshairs
                showCoords
                cursorTag="DECK"
                className="bg-[#EFECE2] border border-[#191714] p-4 mb-5 ink-shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap gap-2">
                    {featuredChapters.map((chap, idx) => {
                      const isActive = idx === activeChapterIdx;
                      return (
                        <button
                          key={`${featuredPost.id}-${chap.time}-${chap.label}`}
                          type="button"
                          data-cursor="PLAY"
                          onClick={() => {
                            setActiveChapterIdx(idx);
                            if (featuredEmbedUrl) setShowVideoPlayer(true);
                          }}
                          className={`font-mono text-[11px] px-3 py-1 cursor-pointer tabular-nums ink-shadow-sm ${
                            isActive
                              ? "bg-[#C2450E] text-[#FFFFFF] border border-[#191714]"
                              : "bg-[#FFFFFF] text-[#191714] border border-[#191714]/40 hover:border-[#191714]"
                          }`}
                        >
                          {chap.time} {chap.label}
                        </button>
                      );
                    })}
                  </div>
                  {currentChapter ? (
                    <span className="font-mono text-[11px] text-[#57534E] tabular-nums flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex items-end gap-[2px] h-3"
                      >
                        <span className="w-[2px] h-full bg-[#C2450E] origin-bottom animate-eq-1" />
                        <span className="w-[2px] h-full bg-[#C2450E] origin-bottom animate-eq-2" />
                        <span className="w-[2px] h-full bg-[#C2450E] origin-bottom animate-eq-3" />
                      </span>
                      <span>
                        PLAYING // {currentChapter.time} {currentChapter.label}
                      </span>
                    </span>
                  ) : null}
                </div>

                {/* Live Playhead Track */}
                <div className="w-full h-1.5 bg-[#DFDBD0] overflow-hidden">
                  <div
                    className="h-full bg-[#C2450E] transition-[width] duration-300 ease-out"
                    style={{ width: `${playheadPercent}%` }}
                  />
                </div>
              </DraftingSurface>
            ) : null}

            {/* Embedded YouTube / Vimeo Player */}
            {showVideoPlayer && featuredEmbedUrl ? (
              <div className="mb-5 border-2 border-[#191714] bg-[#191714] aspect-video w-full overflow-hidden animate-stage-in ink-shadow-md">
                <iframe
                  key={featuredEmbedUrl}
                  src={featuredEmbedUrl}
                  title={featuredPost.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : null}

            {/* Expandable Inline Markdown Margin Notes */}
            {expandedPostIds[featuredPost.id] ? (
              <DraftingSurface
                crosshairs={false}
                spotlightColor="rgba(194, 69, 14, 0.06)"
                className="bg-[#FAF7F0] border border-[#DFDBD0] p-5 sm:p-6 animate-stage-in"
              >
                <p className="font-mono text-[12px] text-[#57534E] mb-4 pb-2 border-b border-[#DFDBD0]">
                  {"// "}
                  {featuredPost.filename}
                </p>
                <MarkdownPaper content={featuredPost.content_md || featuredPost.summary} />
              </DraftingSurface>
            ) : (
              <p className="font-sans text-[15px] leading-[24px] text-[#57534E] max-w-3xl">
                {featuredPost.summary}
              </p>
            )}
          </article>
        ) : null}

        {/* Remaining Archive Rows with Cursor Shading */}
        {remainingPosts.map((post) => {
          const isExpanded = Boolean(expandedPostIds[post.id]);
          const embedUrl = getEmbedUrl(post.video_url, 0);

          return (
            <DraftingSurface
              key={post.id}
              crosshairs={false}
              spotlightColor="rgba(194, 69, 14, 0.075)"
              className="border-b border-[#DFDBD0] -mx-3 px-3"
            >
              <article className="py-7">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-[11px] font-medium uppercase border border-[#191714] text-[#191714] px-2.5 py-0.5 tabular-nums">
                      WK {String(post.week_number).padStart(2, "0")} · {post.type}
                    </span>
                    <span className="font-mono text-[12px] text-[#57534E] tabular-nums">
                      {formatPostDate(post.published_at)}
                      {post.duration ? ` · ${post.duration}` : ""}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {post.tags?.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {post.tags.map((tag) => (
                          <span
                            key={`${post.id}-${tag}`}
                            className="font-mono text-[11px] uppercase text-[#C2450E]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    <button
                      type="button"
                      data-cursor="READ"
                      onClick={() => toggleExpand(post.id)}
                      className="font-mono text-[11px] uppercase tracking-[0.06em] px-2.5 py-1 border border-[#191714]/40 bg-[#FFFFFF] text-[#191714] hover:border-[#191714] cursor-pointer ink-shadow-sm"
                    >
                      {isExpanded ? "CLOSE ⌃" : "READ LOG ⌄"}
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  data-cursor="READ"
                  onClick={() => toggleExpand(post.id)}
                  className="text-left group cursor-pointer block w-full"
                >
                  <h3 className="font-serif text-[26px] sm:text-[30px] leading-[1.2] text-[#191714] group-hover:text-[#C2450E] transition-all duration-200 group-hover:translate-x-1.5 mb-2">
                    {post.title}
                  </h3>
                  <p className="font-sans text-[15px] leading-[24px] text-[#57534E] max-w-3xl">
                    {post.summary}
                  </p>
                </button>

                {isExpanded ? (
                  <div className="mt-5 bg-[#FAF7F0] border border-[#191714] p-5 sm:p-6 animate-stage-in ink-shadow-sm">
                    <div className="flex items-center justify-between gap-2 pb-2 mb-4 border-b border-[#DFDBD0]">
                      <span className="font-mono text-[12px] text-[#57534E]">
                        {"// "}
                        {post.filename}
                      </span>
                      {embedUrl ? (
                        <a
                          href={post.video_url ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          data-cursor="OPEN ↗"
                          className="font-mono text-[11px] text-[#C2450E] hover:underline"
                        >
                          OPEN VIDEO ↗
                        </a>
                      ) : null}
                    </div>
                    {embedUrl ? (
                      <div className="mb-5 border border-[#191714] bg-[#191714] aspect-video w-full overflow-hidden">
                        <iframe
                          src={embedUrl}
                          title={post.title}
                          className="w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : null}
                    <MarkdownPaper content={post.content_md || post.summary} />
                  </div>
                ) : null}
              </article>
            </DraftingSurface>
          );
        })}
      </div>
    </section>
  );
}
