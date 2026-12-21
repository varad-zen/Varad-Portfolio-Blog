"use client";

import { useState } from "react";
import { Post } from "@/types/database";
import { formatPostDate, getEmbedUrl } from "@/lib/video";
import { MarkdownPaper } from "@/components/MarkdownPaper";

interface StudioTapeProps {
  posts: Post[];
}

export function StudioTape({ posts }: StudioTapeProps) {
  const featuredPost = posts.find((p) => p.is_featured) ?? posts[0] ?? null;
  const remainingPosts = posts.filter((p) => p.id !== featuredPost?.id);

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [expandedPostIds, setExpandedPostIds] = useState<Record<string, boolean>>(() =>
    featuredPost ? { [featuredPost.id]: true } : {}
  );
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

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
    <section id="vlogs" className="bg-[#FFFFFF] border-t border-[#DFDBD0] py-16 sm:py-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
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

              <div className="flex items-center gap-4">
                {featuredEmbedUrl ? (
                  <button
                    type="button"
                    onClick={() => setShowVideoPlayer((prev) => !prev)}
                    className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#C2450E] hover:text-[#191714] transition-colors cursor-pointer"
                  >
                    {showVideoPlayer ? "HIDE VIDEO PLAYER ▲" : "WATCH EMBEDDED VLOG ▶"}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => toggleExpand(featuredPost.id)}
                  className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#191714] hover:text-[#C2450E] transition-colors cursor-pointer"
                >
                  {expandedPostIds[featuredPost.id]
                    ? "HIDE MARKDOWN NOTES ⌃"
                    : "READ MARKDOWN NOTES ⌄"}
                </button>
              </div>
            </div>

            <h3 className="font-serif text-[30px] sm:text-[36px] leading-[1.15] text-[#191714] mb-5">
              {featuredPost.title}
            </h3>

            {/* Interactive Chapter Scrubber Bar */}
            {featuredChapters.length > 0 ? (
              <div className="bg-[#EFECE2] border border-[#DFDBD0] p-4 mb-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap gap-2">
                    {featuredChapters.map((chap, idx) => {
                      const isActive = idx === activeChapterIdx;
                      return (
                        <button
                          key={`${featuredPost.id}-${chap.time}-${chap.label}`}
                          type="button"
                          onClick={() => {
                            setActiveChapterIdx(idx);
                            if (featuredEmbedUrl) setShowVideoPlayer(true);
                          }}
                          className={`font-mono text-[11px] px-3 py-1 transition-colors cursor-pointer tabular-nums ${
                            isActive
                              ? "bg-[#C2450E] text-[#FFFFFF]"
                              : "bg-[#FFFFFF] text-[#191714] border border-[#DFDBD0] hover:border-[#191714]"
                          }`}
                        >
                          {chap.time} {chap.label}
                        </button>
                      );
                    })}
                  </div>
                  {currentChapter ? (
                    <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                      PLAYING // {currentChapter.time} {currentChapter.label}
                    </span>
                  ) : null}
                </div>

                {/* Live Playhead Track */}
                <div className="w-full h-1.5 bg-[#DFDBD0] overflow-hidden">
                  <div
                    className="h-full bg-[#C2450E] transition-all duration-300"
                    style={{ width: `${playheadPercent}%` }}
                  />
                </div>
              </div>
            ) : null}

            {/* Embedded YouTube / Vimeo Player */}
            {showVideoPlayer && featuredEmbedUrl ? (
              <div className="mb-5 border border-[#191714] bg-[#191714] aspect-video w-full overflow-hidden">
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
              <div className="bg-[#FAF7F0] border border-[#DFDBD0] p-5 sm:p-6">
                <p className="font-mono text-[12px] text-[#57534E] mb-4 pb-2 border-b border-[#DFDBD0]">
                  {"// "}
                  {featuredPost.filename}
                </p>
                <MarkdownPaper content={featuredPost.content_md || featuredPost.summary} />
              </div>
            ) : (
              <p className="font-sans text-[15px] leading-[24px] text-[#57534E] max-w-3xl">
                {featuredPost.summary}
              </p>
            )}
          </article>
        ) : null}

        {/* Remaining Archive Rows */}
        {remainingPosts.map((post) => {
          const isExpanded = Boolean(expandedPostIds[post.id]);
          const embedUrl = getEmbedUrl(post.video_url, 0);

          return (
            <article key={post.id} className="py-7 border-b border-[#DFDBD0]">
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
                    onClick={() => toggleExpand(post.id)}
                    className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#191714] hover:text-[#C2450E] transition-colors cursor-pointer"
                  >
                    {isExpanded ? "CLOSE ⌃" : "READ LOG ⌄"}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleExpand(post.id)}
                className="text-left group cursor-pointer block w-full"
              >
                <h3 className="font-serif text-[26px] sm:text-[30px] leading-[1.2] text-[#191714] group-hover:text-[#C2450E] transition-colors mb-2">
                  {post.title}
                </h3>
                <p className="font-sans text-[15px] leading-[24px] text-[#57534E] max-w-3xl">
                  {post.summary}
                </p>
              </button>

              {isExpanded ? (
                <div className="mt-5 bg-[#FAF7F0] border border-[#DFDBD0] p-5 sm:p-6">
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
          );
        })}
      </div>
    </section>
  );
}
