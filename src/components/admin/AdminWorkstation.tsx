"use client";

import {
  ChangeEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePageTransition } from "@/components/TransitionProvider";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { PORTFOLIO_CONFIG } from "@/data/portfolio";
import { getJourneyStats } from "@/lib/journey";
import {
  DbProject,
  DbRoadmapPhase,
  MediaAsset,
  Post,
  PostChapter,
  PostType,
  SiteSettings,
} from "@/types/database";
import { formatPostDate, parseTimeToSeconds } from "@/lib/video";
import { MarkdownPaper } from "@/components/MarkdownPaper";
import {
  PhasesCmsPanel,
  ProjectsCmsPanel,
  SiteSettingsCmsPanel,
} from "@/components/admin/AdminCmsPanels";
import {
  StarkEditorHandle,
  StarkMarkdownEditor,
} from "@/components/admin/StarkMarkdownEditor";

type AdminTab = "logs" | "projects" | "phases" | "site";

interface AdminWorkstationProps {
  initialPosts: Post[];
  initialMedia: MediaAsset[];
  initialProjects: DbProject[];
  initialPhases: DbRoadmapPhase[];
  initialSiteSettings: SiteSettings;
  operatorEmail: string;
}

interface LogEntry {
  id: string;
  time: string;
  message: string;
  tone?: "normal" | "amber" | "orange";
}

function nowStamp(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) || `entry-${Date.now()}`
  );
}

function parseChaptersInput(raw: string): PostChapter[] {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
      if (!match) return null;
      return {
        time: match[1],
        seconds: parseTimeToSeconds(match[1]),
        label: match[2].trim(),
      };
    })
    .filter((c): c is PostChapter => c !== null);
}

function formatChaptersInput(chapters: PostChapter[]): string {
  if (!Array.isArray(chapters)) return "";
  return chapters.map((c) => `${c.time} ${c.label}`).join("\n");
}

function extractTitleFromMarkdown(md: string, fallback: string): string {
  const match = md.match(/^#\s+(.+)$/m);
  return match?.[1]?.trim() || fallback;
}

function extractSummaryFromMarkdown(md: string, fallback: string): string {
  const lines = md
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#") && !l.startsWith("```") && !l.startsWith("!["));
  return lines[0]?.slice(0, 220) || fallback;
}

function stripLeadingH1(md: string): string {
  return md.replace(/^#\s+.+\n+/, "");
}

export function AdminWorkstation({
  initialPosts,
  initialMedia,
  initialProjects,
  initialPhases,
  initialSiteSettings,
  operatorEmail,
}: AdminWorkstationProps) {
  const router = useRouter();
  const { navigateWithTransition } = usePageTransition();
  const supabase = useMemo(() => createClient(), []);
  const editorRef = useRef<StarkEditorHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>("logs");
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [media, setMedia] = useState<MediaAsset[]>(initialMedia);
  const [projects, setProjects] = useState<DbProject[]>(initialProjects);
  const [phases, setPhases] = useState<DbRoadmapPhase[]>(initialPhases);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(initialSiteSettings);
  const [activeId, setActiveId] = useState<string>(initialPosts[0]?.id ?? "");

  // Editable fields for active post
  const activePost = useMemo(
    () => posts.find((p) => p.id === activeId) ?? null,
    [posts, activeId]
  );

  const [title, setTitle] = useState(activePost?.title ?? "");
  const [filename, setFilename] = useState(activePost?.filename ?? "day01_wk01_log.md");
  const [type, setType] = useState<PostType>(activePost?.type ?? "vlog");
  const [dayNumber, setDayNumber] = useState<number>(
    activePost?.day_number ?? getJourneyStats().day
  );
  const [weekNumber, setWeekNumber] = useState<number>(
    activePost?.week_number ?? getJourneyStats().week
  );
  const [duration, setDuration] = useState(activePost?.duration ?? "");
  const [videoUrl, setVideoUrl] = useState(activePost?.video_url ?? "");
  const [tagsList, setTagsList] = useState<string[]>(activePost?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [chaptersList, setChaptersList] = useState<PostChapter[]>(
    Array.isArray(activePost?.chapters) ? activePost.chapters : []
  );
  const [chapTimeInput, setChapTimeInput] = useState("");
  const [chapLabelInput, setChapLabelInput] = useState("");
  const [isFeatured, setIsFeatured] = useState(activePost?.is_featured ?? false);
  const [contentMd, setContentMd] = useState(activePost?.content_md ?? "");

  const [showMetaDrawer, setShowMetaDrawer] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingState, setSavingState] = useState<"idle" | "draft" | "publish" | "upload">("idle");
  const [statusMessage, setStatusMessage] = useState("READY // BRANCH 01");
  const [cursorStats, setCursorStats] = useState({ line: 1, col: 1 });
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const pushLog = useCallback(
    (message: string, tone: LogEntry["tone"] = "normal") => {
      setLogs((prev) => [
        ...prev.slice(-40),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          time: nowStamp(),
          message,
          tone,
        },
      ]);
    },
    []
  );

  // Subtle timestamped boot sequence on login/mount
  useEffect(() => {
    const bootLines: { delay: number; msg: string; tone?: LogEntry["tone"] }[] = [
      { delay: 60, msg: "mounting ~/journal/ via supabase_ssr", tone: "normal" },
      { delay: 240, msg: `operator verified: ${operatorEmail}`, tone: "amber" },
      { delay: 440, msg: "rls uid policy active · intellisense ready", tone: "normal" },
      {
        delay: 640,
        msg: activePost
          ? `loaded ~/journal/${activePost.filename}`
          : "archive ready · click + NEW_ENTRY.MD",
        tone: "orange",
      },
    ];

    const timers = bootLines.map((item) =>
      window.setTimeout(() => pushLog(item.msg, item.tone), item.delay)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const loadPostIntoEditor = useCallback(
    (post: Post) => {
      setActiveId(post.id);
      setTitle(post.title);
      setFilename(post.filename);
      setType(post.type);
      setDayNumber(post.day_number ?? 1);
      setWeekNumber(post.week_number ?? 1);
      setDuration(post.duration ?? "");
      setVideoUrl(post.video_url ?? "");
      setTagsList(Array.isArray(post.tags) ? post.tags : []);
      setTagInput("");
      setChaptersList(Array.isArray(post.chapters) ? post.chapters : []);
      setChapTimeInput("");
      setChapLabelInput("");
      setIsFeatured(post.is_featured);
      setContentMd(post.content_md);
      setStatusMessage(`LOADED // ${post.filename.toUpperCase()}`);
      pushLog(`loaded ~/journal/${post.filename}`);
    },
    [pushLog]
  );

  const triggerSiteRevalidate = useCallback(() => {
    fetch("/api/revalidate", { method: "POST" }).catch(() => {
      // ignore network errors
    });
    router.refresh();
  }, [router]);

  const handleCreateNew = async () => {
    const journey = getJourneyStats(siteSettings.journey_start_date);
    const currentDay = journey.day;
    const currentWeek = journey.week;
    const stamp = Date.now().toString().slice(-4);
    const newFilename = `day${journey.dayPadded}_vlog_${stamp}.md`;
    const newTitle = `Day ${currentDay} Studio Vlog`;
    const newContent = `# ${newTitle}\n\nDocumenting what I built, learned, and filmed today.\n\n## Key Takeaway\nType \`/time\` to drop the live timestamp or \`/\` for Markdown commands.\n`;

    setSavingState("publish");
    const { data, error } = await supabase
      .from("posts")
      .insert({
        slug: slugify(`${newTitle}-${stamp}`),
        filename: newFilename,
        title: newTitle,
        type: "vlog",
        status: "published",
        day_number: currentDay,
        week_number: currentWeek,
        summary: "Documenting what I built, learned, and filmed today.",
        content_md: newContent,
        duration: "03:00",
        chapters: [],
        tags: ["DEVLOG"],
        is_featured: false,
        published_at: new Date().toISOString(),
      })
      .select()
      .single();

    setSavingState("idle");

    if (error || !data) {
      pushLog(`create failed: ${error?.message ?? "unknown"}`, "orange");
      setStatusMessage("ERROR // CREATE FAILED");
      return;
    }

    const created = data as Post;
    setPosts((prev) => [created, ...prev]);
    loadPostIntoEditor(created);
    pushLog(`created & published ~/journal/${created.filename}`, "orange");
    setStatusMessage(`LIVE // ${created.filename.toUpperCase()} PUBLISHED`);
    triggerSiteRevalidate();
  };

  const handleAddTag = () => {
    const clean = tagInput
      .trim()
      .replace(/^#+/, "")
      .replace(/\s+/g, "")
      .toUpperCase();
    if (!clean) return;
    if (!tagsList.includes(clean)) {
      setTagsList((prev) => [...prev, clean]);
    }
    setTagInput("");
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTagsList((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddChapter = () => {
    const cleanTime = chapTimeInput.trim() || "00:00";
    const cleanLabel = chapLabelInput.trim();
    if (!cleanLabel) return;
    const nextChapter: PostChapter = {
      time: cleanTime,
      seconds: parseTimeToSeconds(cleanTime),
      label: cleanLabel,
    };
    setChaptersList((prev) => [...prev, nextChapter]);
    setChapTimeInput("");
    setChapLabelInput("");
  };

  const handleRemoveChapter = (idxToRemove: number) => {
    setChaptersList((prev) => prev.filter((_, i) => i !== idxToRemove));
  };

  const handleRenamePost = async (post: Post) => {
    const trimmed = renameDraft.trim();
    setRenamingId(null);
    if (!trimmed) return;

    const cleanName = trimmed.endsWith(".md") ? trimmed : `${trimmed}.md`;
    if (cleanName === post.filename) return;

    const { data, error } = await supabase
      .from("posts")
      .update({ filename: cleanName })
      .eq("id", post.id)
      .select()
      .single();

    if (error || !data) {
      pushLog(`rename failed: ${error?.message ?? "duplicate name"}`, "orange");
      setStatusMessage("ERROR // RENAME FAILED");
      return;
    }

    const updated = data as Post;
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    if (post.id === activeId) {
      setFilename(updated.filename);
    }
    setStatusMessage(`RENAMED // ${updated.filename.toUpperCase()}`);
    pushLog(`renamed ${post.filename} -> ${updated.filename}`, "amber");
    triggerSiteRevalidate();
  };

  const handleDeletePostById = async (target: Post) => {
    setConfirmDeleteId(null);
    const { error } = await supabase.from("posts").delete().eq("id", target.id);
    if (error) {
      pushLog(`delete failed: ${error.message}`, "orange");
      setStatusMessage("ERROR // DELETE FAILED");
      return;
    }

    const remaining = posts.filter((p) => p.id !== target.id);
    setPosts(remaining);
    pushLog(`deleted ~/journal/${target.filename}`, "orange");
    setStatusMessage(`DELETED // ${target.filename.toUpperCase()}`);

    if (target.id === activeId) {
      if (remaining[0]) {
        loadPostIntoEditor(remaining[0]);
      } else {
        setActiveId("");
        setContentMd("");
        setTitle("");
        setFilename("untitled.md");
      }
    }
    triggerSiteRevalidate();
  };

  const persistPost = useCallback(
    async (targetStatus: "draft" | "published") => {
      if (!activePost) return;

      setSavingState(targetStatus === "published" ? "publish" : "draft");
      setStatusMessage(
        targetStatus === "published"
          ? "PUBLISHING // SYNCING TO TAPE..."
          : "SAVING // WRITING DRAFT..."
      );

      const resolvedTitle = extractTitleFromMarkdown(contentMd, title || "Untitled Entry");
      const resolvedSummary = extractSummaryFromMarkdown(contentMd, activePost.summary);
      const cleanFilename = filename.trim().endsWith(".md")
        ? filename.trim()
        : `${filename.trim() || `day${dayNumber}_vlog`}.md`;

      // If featuring this post, clear previous featured flag first
      if (isFeatured) {
        await supabase
          .from("posts")
          .update({ is_featured: false })
          .neq("id", activePost.id);
      }

      const payload = {
        title: resolvedTitle,
        filename: cleanFilename,
        type: "vlog" as PostType,
        status: targetStatus,
        day_number: Math.max(1, Number(dayNumber) || 1),
        week_number: Math.max(1, Number(weekNumber) || 1),
        summary: resolvedSummary,
        content_md: contentMd,
        video_url: videoUrl.trim() || null,
        duration: duration.trim() || null,
        chapters: chaptersList,
        tags: tagsList,
        is_featured: isFeatured,
        published_at:
          targetStatus === "published"
            ? activePost.published_at ?? new Date().toISOString()
            : activePost.published_at,
      };

      const { data, error } = await supabase
        .from("posts")
        .update(payload)
        .eq("id", activePost.id)
        .select()
        .single();

      setSavingState("idle");

      if (error || !data) {
        pushLog(`sync error: ${error?.message ?? "permission denied"}`, "orange");
        setStatusMessage("ERROR // SUPABASE SYNC FAILED");
        return;
      }

      const updated = data as Post;
      setTitle(updated.title);
      setFilename(updated.filename);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === updated.id
            ? updated
            : isFeatured
              ? { ...p, is_featured: false }
              : p
        )
      );

      if (targetStatus === "published") {
        setStatusMessage(`PUBLISHED // ${updated.filename.toUpperCase()} LIVE`);
        pushLog(`published ${updated.filename} to studio tape`, "orange");
      } else {
        setStatusMessage(`SAVED DRAFT // ${updated.filename.toUpperCase()}`);
        pushLog(`saved draft ${updated.filename} to supabase`, "amber");
      }
      triggerSiteRevalidate();
    },
    [
      activePost,
      chaptersList,
      contentMd,
      dayNumber,
      duration,
      filename,
      isFeatured,
      pushLog,
      supabase,
      tagsList,
      title,
      triggerSiteRevalidate,
      videoUrl,
      weekNumber,
    ]
  );

  const handleDeleteActive = async () => {
    if (!activePost) return;
    const confirmed = window.confirm(
      `Delete ${activePost.filename} permanently from Supabase?`
    );
    if (!confirmed) return;

    const { error } = await supabase.from("posts").delete().eq("id", activePost.id);
    if (error) {
      pushLog(`delete failed: ${error.message}`, "orange");
      return;
    }

    const remaining = posts.filter((p) => p.id !== activePost.id);
    setPosts(remaining);
    pushLog(`deleted ~/journal/${activePost.filename}`, "orange");

    if (remaining[0]) {
      loadPostIntoEditor(remaining[0]);
    } else {
      setActiveId("");
      setContentMd("");
      setTitle("");
    }
  };

  const handleUploadMedia = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSavingState("upload");
    setStatusMessage(`UPLOADING // ${file.name.toUpperCase()}...`);

    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const label = cleanName.replace(/\.[^.]+$/, "").slice(0, 24);
    const storagePath = `uploads/${Date.now()}_${cleanName}`;

    const { error: uploadError } = await supabase.storage
      .from("media")
      .upload(storagePath, file, { upsert: true });

    if (uploadError) {
      setSavingState("idle");
      pushLog(`upload error: ${uploadError.message}`, "orange");
      setStatusMessage("ERROR // MEDIA UPLOAD FAILED");
      e.target.value = "";
      return;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("media").getPublicUrl(storagePath);

    const { data: inserted, error: dbError } = await supabase
      .from("media")
      .insert({
        label,
        storage_path: storagePath,
        public_url: publicUrl,
        alt_text: label.replace(/[_-]+/g, " "),
        mime_type: file.type,
        size_bytes: file.size,
      })
      .select()
      .single();

    setSavingState("idle");
    e.target.value = "";

    if (dbError || !inserted) {
      pushLog(`media db error: ${dbError?.message ?? "failed"}`, "orange");
      return;
    }

    const asset = inserted as MediaAsset;
    setMedia((prev) => [asset, ...prev]);
    setStatusMessage(`MEDIA READY // ${asset.label.toUpperCase()}`);
    pushLog(`uploaded ${asset.label} -> media bucket`, "amber");
  };

  const handleEmbedMedia = (asset: MediaAsset) => {
    const snippet = `\n![${asset.alt_text || asset.label}](${asset.public_url})\n`;
    editorRef.current?.insertAtCursor(snippet);
    pushLog(`embedded ![${asset.label}] into buffer`);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  // Global keyboard shortcuts (Cmd/Ctrl+S, Cmd/Ctrl+Enter)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        persistPost("draft");
      } else if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        persistPost("published");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [persistPost]);

  // Live telemetry calculations
  const telemetry = useMemo(() => {
    const words = contentMd
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    const readMinutes = Math.max(1, Math.ceil(words / 200));
    const imageMatches = contentMd.match(/!\[[^\]]*\]\([^)]+\)/g) ?? [];
    const lines = contentMd ? contentMd.split("\n").length : 0;
    const chars = contentMd.length;

    return {
      words,
      readLabel: `${String(readMinutes).padStart(2, "0")}M`,
      mediaCount: `${imageMatches.length} IMG`,
      lines,
      chars,
    };
  }, [contentMd]);

  const previewTitle = extractTitleFromMarkdown(contentMd, title || "Untitled Entry");
  const previewBody = stripLeadingH1(contentMd);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col stark-drafting-grid text-[#F2EFE9] font-mono select-none">
      {/* Top Workstation Bar (40px) */}
      <header className="h-10 shrink-0 bg-[#191816] border-b border-[#322F2A] px-3 flex items-center justify-between gap-4 text-[11px]">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={(e) =>
              navigateWithTransition(
                "/",
                { x: e.clientX, y: e.clientY },
                "to-paper"
              )
            }
            className="px-2 py-1 bg-[#22201D] border border-[#4D4840] text-[#F2EFE9] hover:border-[#E5A93C] transition-colors shrink-0 cursor-pointer"
          >
            ← PUBLIC SITE
          </button>
          <span className="text-[#F06A35] font-semibold tracking-[0.04em] shrink-0">
            {siteSettings.admin_os_stamp}
          </span>
          <span className="text-[#5E5A53]">|</span>
          <div className="flex items-center gap-1 shrink-0">
            {(["logs", "projects", "phases", "site"] as AdminTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`px-2 py-0.5 text-[10.5px] uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                  activeTab === tab
                    ? "bg-[#22201D] border-[#E5A93C] text-[#E5A93C]"
                    : "border-transparent text-[#9C968B] hover:text-[#F2EFE9]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          {activeTab === "logs" ? (
            <span className="text-[#9C968B] truncate hidden lg:inline">
              ~/journal/{filename}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSignOut}
            className="px-2.5 py-1 text-[#9C968B] hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            SIGN OUT
          </button>
          {activeTab === "logs" ? (
            <>
              <button
                type="button"
                disabled={!activePost || savingState !== "idle"}
                onClick={() => persistPost("draft")}
                className="px-3 py-1 bg-[#22201D] border border-[#4D4840] text-[#F2EFE9] hover:border-[#E5A93C] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {savingState === "draft" ? "SAVING..." : "SAVE DRAFT"}
              </button>
              <button
                type="button"
                disabled={!activePost || savingState !== "idle"}
                onClick={() => persistPost("published")}
                className="px-3 py-1 bg-[#C2450E] hover:bg-[#F06A35] text-[#FFFFFF] font-semibold disabled:opacity-50 transition-colors cursor-pointer"
              >
                {savingState === "publish" ? "PUBLISHING..." : "PUBLISH TO TAPE"}
              </button>
            </>
          ) : null}
        </div>
      </header>

      {/* Main Content Area: Switchable CMS Tabs */}
      {activeTab === "projects" ? (
        <ProjectsCmsPanel
          supabase={supabase}
          projects={projects}
          setProjects={setProjects}
          onLog={pushLog}
          onStatus={setStatusMessage}
        />
      ) : activeTab === "phases" ? (
        <PhasesCmsPanel
          supabase={supabase}
          phases={phases}
          setPhases={setPhases}
          onLog={pushLog}
          onStatus={setStatusMessage}
        />
      ) : activeTab === "site" ? (
        <SiteSettingsCmsPanel
          supabase={supabase}
          settings={siteSettings}
          setSettings={setSiteSettings}
          onLog={pushLog}
          onStatus={setStatusMessage}
        />
      ) : (
        /* 12-Column Cockpit Grid (LOGS) */
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 p-3">
        {/* Left Rail (3 cols): ARCHIVE_TREE + SYS_TELEMETRY */}
        <div className="col-span-3 flex flex-col gap-3 min-h-0">
          {/* WIN_01 // ARCHIVE_TREE */}
          <section className="flex-1 min-h-0 bg-[#191816] border border-[#4D4840] flex flex-col">
            <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
              <span className="text-[#E5A93C] font-medium">
                WIN_01 // ARCHIVE_TREE
              </span>
              <span className="text-[#9C968B] tabular-nums">
                {String(posts.length).padStart(2, "0")} FILES
              </span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-2 space-y-1.5">
              {posts.map((post) => {
                const isActive = post.id === activeId;
                const isRenaming = renamingId === post.id;
                const isConfirmingDel = confirmDeleteId === post.id;
                const tagColor =
                  post.type === "vlog"
                    ? "text-[#F06A35]"
                    : post.type === "essay"
                      ? "text-[#E5A93C]"
                      : "text-[#9C968B]";
                const dateStamp = formatPostDate(
                  post.published_at ?? post.created_at
                );

                return (
                  <div
                    key={post.id}
                    className={`group px-2.5 py-2 border transition-colors ${
                      isActive
                        ? "bg-[#22201D] border-[#C2450E] text-[#F2EFE9]"
                        : "bg-transparent border-[#322F2A]/60 text-[#9C968B] hover:bg-[#22201D]/60 hover:text-[#F2EFE9]"
                    }`}
                  >
                    {/* Top Row: Filename (or inline rename input) + Rename / Delete actions */}
                    <div className="flex items-center justify-between gap-1.5">
                      {isRenaming ? (
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => handleRenamePost(post)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleRenamePost(post);
                            if (e.key === "Escape") setRenamingId(null);
                          }}
                          className="flex-1 min-w-0 bg-[#121110] border border-[#E5A93C] px-1.5 py-0.5 text-[11px] text-[#F2EFE9] outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => loadPostIntoEditor(post)}
                          onDoubleClick={() => {
                            setRenamingId(post.id);
                            setRenameDraft(post.filename);
                          }}
                          className="flex-1 min-w-0 flex items-center gap-2 text-left text-[11.5px] cursor-pointer"
                          title="Click to open · Double-click to rename"
                        >
                          <span
                            className={`w-1.5 h-1.5 shrink-0 ${
                              post.status === "published"
                                ? "bg-[#E5A93C]"
                                : "bg-[#5E5A53]"
                            }`}
                            title={post.status}
                          />
                          <span className="truncate font-medium">
                            {post.filename}
                          </span>
                        </button>
                      )}

                      {!isRenaming ? (
                        <div className="flex items-center gap-1 shrink-0">
                          {isConfirmingDel ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeletePostById(post)}
                                className="px-1.5 py-0.5 bg-[#C2450E] text-[#FFFFFF] text-[9px] font-semibold cursor-pointer"
                              >
                                DEL?
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1 py-0.5 bg-[#121110] border border-[#4D4840] text-[#9C968B] text-[9px] cursor-pointer"
                              >
                                NO
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingId(post.id);
                                  setRenameDraft(post.filename);
                                }}
                                title="Rename blog file"
                                className="px-1.5 py-0.5 text-[9.5px] bg-[#121110] text-[#E5A93C] border border-[#4D4840] hover:border-[#E5A93C] cursor-pointer"
                              >
                                REN
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(post.id)}
                                title="Delete blog"
                                aria-label={`Delete ${post.filename}`}
                                className="px-1.5 py-0.5 text-[12px] leading-none font-bold bg-[#121110] text-[#F06A35] border border-[#F06A35]/60 hover:bg-[#C2450E] hover:text-[#FFFFFF] hover:border-[#C2450E] cursor-pointer"
                              >
                                ×
                              </button>
                            </>
                          )}
                        </div>
                      ) : null}
                    </div>

                    {/* Bottom Row: Clear Day, Week, Date, Time & Type */}
                    <button
                      type="button"
                      onClick={() => loadPostIntoEditor(post)}
                      className="w-full mt-1.5 flex items-center justify-between gap-2 text-[9.5px] tabular-nums cursor-pointer"
                    >
                      <span className="text-[#9C968B] truncate">
                        DAY {String(post.day_number ?? 1).padStart(2, "0")} · WK{" "}
                        {String(post.week_number ?? 1).padStart(2, "0")} ·{" "}
                        {dateStamp}
                      </span>
                      <span className={`uppercase shrink-0 font-semibold ${tagColor}`}>
                        {post.type}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Quick Create Vlog Button */}
            <div className="p-2 border-t border-[#322F2A] shrink-0">
              <button
                type="button"
                onClick={handleCreateNew}
                className="w-full py-2 border border-dashed border-[#4D4840] hover:border-[#E5A93C] text-[#E5A93C] hover:bg-[#22201D] text-[11px] tracking-[0.06em] transition-colors cursor-pointer"
              >
                + NEW_VLOG.MD
              </button>
            </div>
          </section>

          {/* WIN_02 // SYS_TELEMETRY (210px fixed height) */}
          <section className="h-[210px] shrink-0 bg-[#191816] border border-[#4D4840] flex flex-col">
            <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
              <span className="text-[#E5A93C] font-medium">
                WIN_02 // SYS_TELEMETRY
              </span>
              <span className="text-[#9C968B]">ACTIVE</span>
            </div>

            <div className="grid grid-cols-3 gap-2 px-3 py-2.5 border-b border-[#322F2A] shrink-0 tabular-nums">
              <div>
                <p className="text-[9.5px] text-[#9C968B] uppercase">WORDS</p>
                <p className="text-[13px] text-[#F2EFE9] font-medium">
                  {telemetry.words}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] text-[#9C968B] uppercase">READ</p>
                <p className="text-[13px] text-[#F2EFE9] font-medium">
                  {telemetry.readLabel}
                </p>
              </div>
              <div>
                <p className="text-[9.5px] text-[#9C968B] uppercase">MEDIA</p>
                <p className="text-[13px] text-[#F06A35] font-medium">
                  {telemetry.mediaCount}
                </p>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto stark-scroll px-3 py-2 space-y-1 text-[10.5px] leading-[16px] select-text">
              {logs.map((entry) => (
                <div key={entry.id} className="flex gap-1.5">
                  <span className="text-[#E5A93C] shrink-0 tabular-nums">
                    [{entry.time}]
                  </span>
                  <span
                    className={
                      entry.tone === "orange"
                        ? "text-[#F06A35]"
                        : entry.tone === "amber"
                          ? "text-[#E5A93C]"
                          : "text-[#9C968B]"
                    }
                  >
                    {entry.message}
                  </span>
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </section>
        </div>

        {/* Center Column (5 cols): WIN_03 // EDITOR */}
        <section className="col-span-5 bg-[#121110] border border-[#4D4840] flex flex-col min-h-0">
          <div className="h-8 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[#E5A93C] font-medium whitespace-nowrap">
                WIN_03 // EDITOR
              </span>
              <span className="text-[#9C968B] text-[10px] tabular-nums hidden xl:inline">
                DAY {String(dayNumber).padStart(2, "0")} · WK{" "}
                {String(weekNumber).padStart(2, "0")}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const liveTime = new Intl.DateTimeFormat("en-US", {
                    timeZone: "Asia/Kolkata",
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  }).format(new Date());
                  editorRef.current?.insertAtCursor(liveTime);
                }}
                title="Insert current time at cursor (or type /time)"
                className="px-2 py-0.5 bg-[#191816] border border-[#4D4840] text-[#E5A93C] hover:border-[#E5A93C] text-[10px] whitespace-nowrap cursor-pointer"
              >
                + TIME
              </button>
              <button
                type="button"
                onClick={() => setShowMetaDrawer((prev) => !prev)}
                className={`px-2 py-0.5 border text-[10px] whitespace-nowrap cursor-pointer ${
                  showMetaDrawer
                    ? "bg-[#C2450E] border-[#C2450E] text-[#FFFFFF]"
                    : "bg-[#191816] border-[#4D4840] text-[#F2EFE9] hover:border-[#E5A93C]"
                }`}
              >
                {showMetaDrawer ? "DONE" : "TAGS & VIDEO"}
              </button>
            </div>
          </div>

          {/* Simplified 3-Field Details Panel (Video URL, #Hashtags, Timestamps) */}
          {showMetaDrawer && activePost ? (
            <div className="shrink-0 bg-[#191816] border-b border-[#322F2A] p-3 space-y-2.5 text-[11px] select-text">
              {/* 1. Video URL */}
              <div className="flex items-center gap-2">
                <span className="w-[72px] shrink-0 text-[10px] text-[#9C968B]">
                  VIDEO URL
                </span>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="Optional YouTube or Vimeo link"
                  className="flex-1 min-w-0 bg-[#121110] border border-[#4D4840] px-2 py-1 text-[11px] text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>

              {/* 2. #Hashtags */}
              <div className="flex items-start gap-2">
                <span className="w-[72px] shrink-0 text-[10px] text-[#E5A93C] pt-1">
                  #TAGS
                </span>
                <div className="flex-1 flex flex-wrap items-center gap-1.5">
                  {tagsList.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#22201D] border border-[#C2450E]/70 text-[#F06A35] text-[10px]"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="text-[#9C968B] hover:text-[#FFFFFF] cursor-pointer"
                        aria-label={`Remove #${tag}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    placeholder="add tag + Enter"
                    className="w-[120px] bg-[#121110] border border-[#4D4840] px-2 py-0.5 text-[10.5px] text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                  />
                </div>
              </div>

              {/* 3. Top Timestamps / Chapters */}
              <div className="flex items-start gap-2">
                <span className="w-[72px] shrink-0 text-[10px] text-[#E5A93C] pt-1">
                  CHAPTERS
                </span>
                <div className="flex-1 space-y-1.5">
                  {chaptersList.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {chaptersList.map((chap, idx) => (
                        <span
                          key={`${chap.time}-${chap.label}-${idx}`}
                          className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#22201D] border border-[#4D4840] text-[#F2EFE9] text-[10px] tabular-nums"
                        >
                          <span className="text-[#E5A93C]">{chap.time}</span>
                          <span>{chap.label}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveChapter(idx)}
                            className="text-[#F06A35] hover:text-[#FFFFFF] cursor-pointer"
                            aria-label={`Remove chapter ${chap.label}`}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : null}
                  <div className="flex items-center gap-1.5">
                    <input
                      value={chapTimeInput}
                      onChange={(e) => setChapTimeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddChapter();
                        }
                      }}
                      placeholder="00:00"
                      className="w-[58px] bg-[#121110] border border-[#4D4840] px-1.5 py-0.5 text-[10.5px] text-[#E5A93C] tabular-nums outline-none focus:border-[#E5A93C]"
                    />
                    <input
                      value={chapLabelInput}
                      onChange={(e) => setChapLabelInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddChapter();
                        }
                      }}
                      placeholder="Chapter label + Enter"
                      className="flex-1 min-w-0 bg-[#121110] border border-[#4D4840] px-2 py-0.5 text-[10.5px] text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                    />
                    <button
                      type="button"
                      onClick={handleAddChapter}
                      className="px-2 py-0.5 bg-[#C2450E] hover:bg-[#F06A35] text-[#FFFFFF] text-[10px] font-semibold cursor-pointer shrink-0"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* CodeMirror 6 Editor with VS Code-style Autocomplete */}
          <div className="flex-1 min-h-0 flex flex-col select-text">
            <StarkMarkdownEditor
              ref={editorRef}
              value={contentMd}
              onChange={setContentMd}
              onSaveDraft={() => persistPost("draft")}
              onPublish={() => persistPost("published")}
              onCursorStats={setCursorStats}
            />
          </div>

          {/* Editor Bottom Bar */}
          <div className="h-7 shrink-0 bg-[#191816] border-t border-[#322F2A] px-3 flex items-center justify-between gap-2 text-[10.5px] tabular-nums whitespace-nowrap overflow-hidden">
            <span className="text-[#9C968B] truncate">
              LN {cursorStats.line}, COL {cursorStats.col} · TYPE / FOR COMMANDS
            </span>
            <span className="text-[#E5A93C] shrink-0">
              {telemetry.lines}L · {telemetry.chars}C
            </span>
          </div>
        </section>

        {/* Right Column (4 cols): LIVE_OUTPUT + MEDIA_BAY */}
        <div className="col-span-4 flex flex-col gap-3 min-h-0">
          {/* WIN_04 // LIVE_OUTPUT (Archival Paper Preview) */}
          <section className="flex-1 min-h-0 bg-[#191816] border border-[#4D4840] flex flex-col">
            <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
              <span className="text-[#E5A93C] font-medium">
                WIN_04 // LIVE_OUTPUT
              </span>
              <span className="text-[#9C968B]">PAPER PREVIEW</span>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto paper-scroll bg-[#FAF7F0] text-[#191714] p-5 select-text">
              <h1 className="font-serif text-[26px] leading-[30px] tracking-[-0.25px] text-[#191714] mb-2.5">
                {previewTitle}
              </h1>
              <div className="font-mono text-[11px] text-[#57534E] pb-3 mb-4 border-b border-[#DFDBD0] tabular-nums">
                DAY {String(dayNumber).padStart(2, "0")} · WEEK{" "}
                {String(weekNumber).padStart(2, "0")} ·{" "}
                {formatPostDate(
                  activePost?.published_at ?? activePost?.created_at ?? null
                )}
                {duration ? ` · ${duration}` : ""}
                {activePost ? ` · ${activePost.status.toUpperCase()}` : ""}
              </div>

              {/* Live preview of Hashtags */}
              {tagsList.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {tagsList.map((tag) => (
                    <span
                      key={`prev-${tag}`}
                      className="font-mono text-[10px] uppercase px-2 py-0.5 bg-[#FBECE4] text-[#191714] border border-[#C2450E]/60"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}

              {/* Live preview of Top Time Chapters */}
              {chaptersList.length > 0 ? (
                <div className="bg-[#EFECE2] border border-[#191714] p-3 mb-4">
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {chaptersList.map((chap, idx) => (
                      <span
                        key={`prev-chap-${chap.time}-${idx}`}
                        className={`font-mono text-[10px] px-2 py-0.5 tabular-nums ${
                          idx === 0
                            ? "bg-[#C2450E] text-[#FFFFFF]"
                            : "bg-[#FFFFFF] text-[#191714] border border-[#DFDBD0]"
                        }`}
                      >
                        {chap.time} {chap.label}
                      </span>
                    ))}
                  </div>
                  <div className="w-full h-1 bg-[#DFDBD0]">
                    <div className="h-full w-1/3 bg-[#C2450E]" />
                  </div>
                </div>
              ) : null}
              <MarkdownPaper content={previewBody} compact />
            </div>
          </section>

          {/* WIN_05 // MEDIA_BAY (144px fixed height) */}
          <section className="h-[144px] shrink-0 bg-[#191816] border border-[#4D4840] flex flex-col">
            <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
              <span className="text-[#E5A93C] font-medium">
                WIN_05 // MEDIA_BAY
              </span>
              <div className="flex items-center gap-2">
                <span className="text-[#9C968B] hidden sm:inline">
                  CLICK TO EMBED
                </span>
                <button
                  type="button"
                  disabled={savingState === "upload"}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-1.5 py-0.5 bg-[#191816] border border-[#4D4840] text-[#F06A35] hover:border-[#F06A35] text-[10px] cursor-pointer"
                >
                  {savingState === "upload" ? "UPLOADING..." : "+ UPLOAD"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadMedia}
                  className="hidden"
                />
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-x-auto stark-scroll p-2.5 flex items-stretch gap-2.5">
              {media.length === 0 ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border border-dashed border-[#4D4840] hover:border-[#E5A93C] text-[#9C968B] hover:text-[#E5A93C] flex items-center justify-center text-[11px] transition-colors cursor-pointer"
                >
                  + UPLOAD STILL / SCREENSHOT TO SUPABASE STORAGE
                </button>
              ) : (
                media.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => handleEmbedMedia(asset)}
                    className="w-[126px] shrink-0 bg-[#121110] border border-[#4D4840] hover:border-[#E5A93C] flex flex-col overflow-hidden group cursor-pointer"
                    title={`Insert ![${asset.label}](${asset.public_url})`}
                  >
                    <div className="flex-1 min-h-0 w-full overflow-hidden bg-[#22201D]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.public_url}
                        alt={asset.alt_text || asset.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="h-6 px-1.5 bg-[#191816] border-t border-[#322F2A] flex items-center justify-between text-[10px]">
                      <span className="truncate text-[#9C968B] group-hover:text-[#F2EFE9]">
                        {asset.label}
                      </span>
                      <span className="text-[#E5A93C] pl-1">+</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
      )}

      {/* Bottom Status Bar (32px) */}
      <footer className="h-8 shrink-0 bg-[#191816] border-t border-[#322F2A] px-3 flex items-center justify-between text-[11px] text-[#9C968B]">
        <span className="text-[#F2EFE9]">{statusMessage}</span>
        <span className="tabular-nums">
          CMD+S DRAFT · CMD+ENTER PUBLISH · 16:9 LOCKED
        </span>
      </footer>
    </div>
  );
}
