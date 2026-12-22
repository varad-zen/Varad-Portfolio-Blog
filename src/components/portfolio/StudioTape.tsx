"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/lib/supabase/client";
import { Post } from "@/types/database";
import { formatPostDate, getEmbedUrl } from "@/lib/video";
import { MarkdownPaper } from "@/components/MarkdownPaper";
import { DraftingSurface } from "@/components/portfolio/DraftingSurface";
import { usePublicTheme } from "@/components/portfolio/PublicThemeProvider";
import { ShadedButton } from "@/components/portfolio/ShadedButton";

const PAGE_SIZE = 7;

interface StudioTapeProps {
  posts: Post[];
  currentDayPadded: string;
  currentWeekPadded: string;
}

function getPostDayMeta(post: Post) {
  const dayNum = Math.max(1, post.day_number ?? 1);
  const weekNum = Math.max(
    1,
    post.week_number ?? Math.floor((dayNum - 1) / 7) + 1
  );
  const dayPadded = String(dayNum).padStart(2, "0");
  const weekPadded = String(weekNum).padStart(2, "0");
  return {
    dayPadded,
    weekPadded,
    stamp: `DAY ${dayPadded} · WK ${weekPadded}`,
  };
}

export function StudioTape({
  posts: initialPosts,
  currentDayPadded,
  currentWeekPadded,
}: StudioTapeProps) {
  const { theme } = usePublicTheme();
  const supabase = useMemo(() => createClient(), []);
  const sectionRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const openTimerRef = useRef<number | null>(null);

  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [page, setPage] = useState(1);

  const [mounted, setMounted] = useState(false);
  const [activePost, setActivePost] = useState<{
    post: Post;
    dayStamp: string;
  } | null>(null);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [parallaxY, setParallaxY] = useState(0);

  // Keep in sync with server-rendered props on navigation
  useEffect(() => {
    setPosts(initialPosts);
  }, [initialPosts]);

  // Live fetch from Supabase so edits/creates/deletes in /admin reflect automatically
  const fetchLivePosts = useCallback(async () => {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("status", "published")
      .order("day_number", { ascending: false })
      .order("published_at", { ascending: false });

    if (!error && data) {
      setPosts(data as Post[]);
    }
  }, [supabase]);

  useEffect(() => {
    setMounted(true);

    // Refresh when switching back from /admin tab
    const onFocus = () => {
      fetchLivePosts();
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        fetchLivePosts();
      }
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    // Live Supabase Realtime subscription on public.posts
    const channel = supabase
      .channel("public-posts-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posts" },
        () => {
          fetchLivePosts();
        }
      )
      .subscribe();

    return () => {
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
      supabase.removeChannel(channel);
    };
  }, [fetchLivePosts, supabase]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const centerDelta =
        (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      setParallaxY(Math.max(-32, Math.min(32, centerDelta * 40)));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock background scroll & support Escape key when full-viewport window is open
  useEffect(() => {
    if (!activePost) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePost(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activePost]);

  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visiblePosts = posts.slice(startIdx, startIdx + PAGE_SIZE);

  const openPostWindow = (post: Post, dayStamp: string) => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);

    const rowEl = rowRefs.current[post.id];
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (rowEl && !reducedMotion) {
      const rect = rowEl.getBoundingClientRect();
      const targetCenterY = window.innerHeight / 2;
      const rowCenterY = rect.top + rect.height / 2;
      const needsScroll = Math.abs(rowCenterY - targetCenterY) > 60;

      if (needsScroll) {
        rowEl.scrollIntoView({ behavior: "smooth", block: "center" });
        openTimerRef.current = window.setTimeout(() => {
          setActiveChapterIdx(0);
          setActivePost({ post, dayStamp });
        }, 280);
        return;
      }
    }

    setActiveChapterIdx(0);
    setActivePost({ post, dayStamp });
  };

  const modalChapters = Array.isArray(activePost?.post.chapters)
    ? activePost.post.chapters
    : [];
  const currentModalChapter = modalChapters[activeChapterIdx] ?? null;
  const modalPlayheadPct =
    modalChapters.length > 0
      ? Math.round(((activeChapterIdx + 1) / modalChapters.length) * 100)
      : 100;
  const modalEmbedUrl = getEmbedUrl(
    activePost?.post.video_url,
    currentModalChapter?.seconds ?? 0
  );

  const modalPortal =
    mounted && activePost
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePost.post.title}
            data-theme={theme}
            onClick={() => setActivePost(null)}
            className="public-site fixed inset-0 z-[100] bg-[#191714]/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6 animate-backdrop-in"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full sm:max-w-[860px] h-[92dvh] sm:h-auto sm:max-h-[88vh] bg-[#FAF7F0] border-t-2 sm:border-2 border-[#191714] flex flex-col overflow-hidden animate-modal-in"
              style={{ boxShadow: "8px 8px 0px #191714" }}
            >
              {/* Window Titlebar */}
              <div className="h-11 shrink-0 bg-[#191714] text-[#FAF7F0] px-4 flex items-center justify-between gap-3 border-b border-[#191714]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#C2450E] shrink-0" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#E5A93C] shrink-0 tabular-nums">
                    {activePost.dayStamp} · {activePost.post.type}
                  </span>
                  <span className="text-[#5E5A53] hidden sm:inline">/</span>
                  <span className="font-mono text-[11px] text-[#9C968B] truncate hidden sm:inline">
                    {activePost.post.filename}
                  </span>
                </div>

                <button
                  type="button"
                  data-cursor="CLOSE"
                  onClick={() => setActivePost(null)}
                  aria-label="Close window"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#22201D] hover:bg-[#C2450E] text-[#FAF7F0] border border-[#4D4840] font-mono text-[11px] transition-colors cursor-pointer shrink-0"
                >
                  <span className="hidden sm:inline text-[10px] opacity-80">
                    ESC
                  </span>
                  <span className="text-[14px] leading-none">×</span>
                </button>
              </div>

              {/* Scrollable Archival Paper Content */}
              <div className="flex-1 min-h-0 overflow-y-auto paper-scroll p-4 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#DFDBD0]">
                  <span className="font-mono text-[11.5px] text-[#57534E] tabular-nums">
                    {formatPostDate(activePost.post.published_at)}
                    {activePost.post.duration
                      ? ` · ${activePost.post.duration}`
                      : ""}
                  </span>
                  {activePost.post.tags?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {activePost.post.tags.map((tag) => (
                        <span
                          key={`${activePost.post.id}-modal-${tag}`}
                          className="font-mono text-[11px] uppercase text-[#C2450E]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                <h3 className="font-serif text-[32px] sm:text-[40px] leading-[1.1] text-[#191714] mb-5">
                  {activePost.post.title}
                </h3>

                {/* Interactive Chapter Scrubber inside Window */}
                {modalChapters.length > 0 ? (
                  <div className="bg-[#EFECE2] border border-[#191714] p-4 mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div className="flex flex-wrap gap-2">
                        {modalChapters.map((chap, idx) => {
                          const isActive = idx === activeChapterIdx;
                          return (
                            <button
                              key={`${activePost.post.id}-chap-${chap.time}-${chap.label}`}
                              type="button"
                              data-cursor="PLAY"
                              onClick={() => setActiveChapterIdx(idx)}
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
                      {currentModalChapter ? (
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
                            {currentModalChapter.time}{" "}
                            {currentModalChapter.label}
                          </span>
                        </span>
                      ) : null}
                    </div>
                    <div className="w-full h-1.5 bg-[#DFDBD0] overflow-hidden">
                      <div
                        className="h-full bg-[#C2450E] transition-[width] duration-300 ease-out"
                        style={{ width: `${modalPlayheadPct}%` }}
                      />
                    </div>
                  </div>
                ) : null}

                {/* Embedded YouTube / Vimeo Video Player */}
                {modalEmbedUrl ? (
                  <div className="mb-6 border-2 border-[#191714] bg-[#191714] aspect-video w-full overflow-hidden">
                    <iframe
                      key={modalEmbedUrl}
                      src={modalEmbedUrl}
                      title={activePost.post.title}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : null}

                {/* Full Markdown Notes (strip duplicate leading H1 since modal header shows title) */}
                <div className="bg-[#FFFFFF] border border-[#DFDBD0] p-5 sm:p-6">
                  <MarkdownPaper
                    content={(
                      activePost.post.content_md || activePost.post.summary
                    ).replace(/^#\s+.+\n+/, "")}
                  />
                </div>

                {/* Bottom Window Footer */}
                <div className="flex items-center justify-between gap-3 pt-5 mt-6 border-t border-[#DFDBD0]">
                  <span className="font-mono text-[11px] text-[#57534E]">
                    {"// "}
                    {activePost.post.filename}
                  </span>
                  <ShadedButton
                    variant="secondary"
                    cursorTag="CLOSE"
                    onClick={() => setActivePost(null)}
                    className="px-4 py-1.5 text-[11.5px] font-mono uppercase"
                  >
                    <span>Close Window ×</span>
                  </ShadedButton>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <section
      ref={sectionRef}
      id="vlogs"
      className="relative overflow-hidden bg-[#FFFFFF] border-t border-[#DFDBD0] py-16 sm:py-20"
    >
      {/* Continuous scroll-scrubbed archival index watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none absolute -right-4 top-28 font-serif text-[180px] sm:text-[240px] leading-none text-[#191714]/[0.065] will-change-transform"
        style={{ transform: `translate3d(0, ${parallaxY}px, 0)` }}
      >
        03
      </span>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#C2450E] mb-2">
              03 // DAILY VLOGS &amp; NOTES · DAY {currentDayPadded} · WK{" "}
              {currentWeekPadded}
            </p>
            <h2 className="font-serif text-[32px] sm:text-[44px] leading-[1.1] text-[#191714]">
              The studio tape
            </h2>
          </div>
          <p className="font-mono text-[12px] text-[#57534E]">
            Click any tape slate to open its full window
          </p>
        </div>

        {/* Horizontal Film-Slate Tiles (max 7 per page) */}
        {visiblePosts.length === 0 ? (
          <div className="border-2 border-[#191714] bg-[#FAF7F0] p-6 font-mono text-[13px] text-[#57534E] ink-shadow-sm">
            No published vlogs on tape yet.
          </div>
        ) : (
          <div className="space-y-5">
            {visiblePosts.map((post, idx) => {
              const globalIdx = startIdx + idx;
              const isLatest = globalIdx === 0;
              const meta = getPostDayMeta(post);
              const hasVideo = Boolean(post.video_url);
              const chapters = Array.isArray(post.chapters) ? post.chapters : [];

              return (
                <div
                  key={post.id}
                  ref={(el) => {
                    rowRefs.current[post.id] = el;
                  }}
                >
                  <DraftingSurface
                    crosshairs
                    showCoords
                    cursorTag={hasVideo ? "WATCH" : "OPEN"}
                    className={`border-2 transition-all duration-200 ${
                      isLatest
                        ? "bg-[#FAF7F0] border-[#191714] border-l-[5px] border-l-[#C2450E] ink-shadow-md"
                        : "bg-[#FFFFFF] border-[#191714] ink-shadow-sm"
                    }`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => openPostWindow(post, meta.stamp)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          openPostWindow(post, meta.stamp);
                        }
                      }}
                      className="group grid grid-cols-1 md:grid-cols-12 cursor-pointer focus:outline-none"
                    >
                      {/* Left Slate Column: Big Day Stamp + Metadata */}
                      <div className="md:col-span-3 bg-[#EFECE2]/70 archival-hatch border-b md:border-b-0 md:border-r border-[#191714]/20 p-5 flex flex-row md:flex-col justify-between items-center md:items-start gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span
                              className={`font-mono text-[10px] font-semibold uppercase tracking-[0.08em] px-2 py-0.5 ${
                                isLatest
                                  ? "bg-[#C2450E] text-[#FFFFFF]"
                                  : "bg-[#191714] text-[#FAF7F0]"
                              }`}
                            >
                              {isLatest
                                ? "● LATEST"
                                : `TAPE ${String(posts.length - globalIdx).padStart(2, "0")}`}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#57534E]">
                              {post.type}
                            </span>
                          </div>
                          <p className="font-serif text-[32px] sm:text-[36px] leading-none text-[#191714] tabular-nums">
                            Day {meta.dayPadded}
                          </p>
                          <p className="font-mono text-[11px] text-[#C2450E] mt-1 tabular-nums">
                            WK {meta.weekPadded}
                            {post.duration ? ` · ${post.duration}` : ""}
                          </p>
                        </div>

                        <div className="text-right md:text-left">
                          <p className="font-mono text-[10.5px] text-[#57534E] tabular-nums">
                            {formatPostDate(post.published_at ?? post.created_at)}
                          </p>
                          <p className="font-mono text-[10px] text-[#57534E]/75 truncate max-w-[160px] mt-0.5">
                            {post.filename}
                          </p>
                        </div>
                      </div>

                      {/* Center Editorial Column */}
                      <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                          <h3 className="font-serif text-[26px] sm:text-[32px] leading-[1.14] text-[#191714] group-hover:text-[#C2450E] transition-all duration-200 group-hover:translate-x-1 mb-2.5">
                            {post.title}
                          </h3>
                          <p className="font-sans text-[14.5px] leading-[23px] text-[#57534E] mb-4">
                            {post.summary}
                          </p>
                        </div>

                        {/* Tags + Chapter Preview Strip */}
                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#DFDBD0]">
                          {post.tags?.map((tag) => (
                            <span
                              key={`${post.id}-${tag}`}
                              className="font-mono text-[10.5px] uppercase px-2 py-0.5 bg-[#FBECE4] text-[#191714] border border-[#C2450E]/60"
                            >
                              #{tag}
                            </span>
                          ))}
                          {chapters.length > 0 ? (
                            <span className="font-mono text-[10.5px] text-[#57534E] ml-auto tabular-nums">
                              {chapters.length} CHAPTERS ·{" "}
                              {chapters[0]?.time} {chapters[0]?.label}
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {/* Right Action Column */}
                      <div className="md:col-span-2 border-t md:border-t-0 md:border-l border-[#DFDBD0] p-4 sm:p-5 flex md:flex-col items-center justify-between md:justify-center gap-3 bg-[#FFFFFF]/60 group-hover:bg-[#FBECE4]/40 transition-colors">
                        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#57534E] hidden md:block">
                          {hasVideo ? "VIDEO + LOG" : "MARKDOWN"}
                        </span>
                        <span className="inline-flex items-center justify-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] px-3.5 py-2 border border-[#191714] bg-[#FFFFFF] text-[#191714] group-hover:bg-[#C2450E] group-hover:text-[#FFFFFF] transition-colors ink-shadow-sm whitespace-nowrap">
                          <span>{hasVideo ? "WATCH" : "OPEN"}</span>
                          <span className="transition-transform duration-200 group-hover:translate-x-0.5">
                            {hasVideo ? "▶" : "↗"}
                          </span>
                        </span>
                      </div>
                    </div>
                  </DraftingSurface>
                </div>
              );
            })}
          </div>
        )}

        {/* 7-Per-Page In-Page Pagination Controls (Left & Right Arrows) */}
        {posts.length > 0 ? (
          <div className="mt-8 pt-6 border-t border-[#DFDBD0] flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#57534E] tabular-nums">
              SHOWING {String(startIdx + 1).padStart(2, "0")}–
              {String(Math.min(startIdx + PAGE_SIZE, posts.length)).padStart(2, "0")}{" "}
              OF {String(posts.length).padStart(2, "0")} LOGS
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  sectionRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
                className="font-mono text-[12px] px-3 py-1.5 border border-[#191714] bg-[#FFFFFF] text-[#191714] disabled:opacity-35 cursor-pointer ink-shadow-sm"
              >
                ←
              </button>
              <span className="font-mono text-[11px] text-[#57534E] px-2.5 tabular-nums">
                PAGE {String(safePage).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  sectionRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
                className="font-mono text-[12px] px-3 py-1.5 border border-[#191714] bg-[#C2450E] text-[#FFFFFF] disabled:opacity-35 cursor-pointer ink-shadow-sm"
              >
                →
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {modalPortal}
    </section>
  );
}
