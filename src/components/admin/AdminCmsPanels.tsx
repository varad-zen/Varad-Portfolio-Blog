"use client";

import { useState } from "react";
import { SupabaseClient } from "@supabase/supabase-js";
import {
  DbProject,
  DbRoadmapPhase,
  SiteSettings,
} from "@/types/database";

interface ProjectsEditorProps {
  supabase: SupabaseClient;
  projects: DbProject[];
  setProjects: React.Dispatch<React.SetStateAction<DbProject[]>>;
  onLog: (msg: string, tone?: "normal" | "amber" | "orange") => void;
  onStatus: (msg: string) => void;
}

export function ProjectsCmsPanel({
  supabase,
  projects,
  setProjects,
  onLog,
  onStatus,
}: ProjectsEditorProps) {
  const [selectedId, setSelectedId] = useState(projects[0]?.id ?? "");
  const active = projects.find((p) => p.id === selectedId) ?? projects[0] ?? null;

  const [title, setTitle] = useState(active?.title ?? "");
  const [indexLabel, setIndexLabel] = useState(active?.index_label ?? "01");
  const [meta, setMeta] = useState(active?.meta ?? "");
  const [badge, setBadge] = useState(active?.badge ?? "");
  const [description, setDescription] = useState(active?.description ?? "");
  const [stackLabel, setStackLabel] = useState(active?.stack_label ?? "");
  const [ctaLabel, setCtaLabel] = useState(active?.cta_label ?? "");
  const [ctaUrl, setCtaUrl] = useState(active?.cta_url ?? "");
  const [saving, setSaving] = useState(false);

  const selectProject = (p: DbProject) => {
    setSelectedId(p.id);
    setTitle(p.title);
    setIndexLabel(p.index_label);
    setMeta(p.meta);
    setBadge(p.badge);
    setDescription(p.description);
    setStackLabel(p.stack_label);
    setCtaLabel(p.cta_label);
    setCtaUrl(p.cta_url);
  };

  const handleSave = async () => {
    if (!active) return;
    setSaving(true);
    onStatus("SYNCING // UPDATING PROJECT...");

    const { data, error } = await supabase
      .from("projects")
      .update({
        title: title.trim(),
        index_label: indexLabel.trim(),
        meta: meta.trim(),
        badge: badge.trim(),
        description: description.trim(),
        stack_label: stackLabel.trim(),
        cta_label: ctaLabel.trim(),
        cta_url: ctaUrl.trim(),
      })
      .eq("id", active.id)
      .select()
      .single();

    setSaving(false);
    if (error || !data) {
      onLog(`project save failed: ${error?.message ?? "error"}`, "orange");
      onStatus("ERROR // PROJECT SYNC FAILED");
      return;
    }

    const updated = data as DbProject;
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    onLog(`synced project ${updated.index_label}: ${updated.title}`, "amber");
    onStatus(`SAVED // PROJECT ${updated.index_label} LIVE`);
  };

  const handleAdd = async () => {
    const nextOrder =
      projects.reduce((m, p) => Math.max(m, p.sort_order), 0) + 1;
    const nextIdx = String(nextOrder).padStart(2, "0");

    const { data, error } = await supabase
      .from("projects")
      .insert({
        sort_order: nextOrder,
        index_label: nextIdx,
        title: `New Project ${nextIdx}`,
        meta: "NEXT.JS · TYPESCRIPT",
        badge: "BUILD // NEW",
        description: "Describe what you built and why it matters.",
        scrubber_label: "KEY FEATURES",
        scrubber_time: "03 MODULES",
        chapters: [
          { time: "01", label: "Overview" },
          { time: "02", label: "Core Build", active: true },
        ],
        stack_label: "NEXT.JS · SUPABASE",
        cta_label: "View on GitHub",
        cta_url: "https://github.com/varad-zen",
      })
      .select()
      .single();

    if (error || !data) {
      onLog(`create project failed: ${error?.message ?? "error"}`, "orange");
      return;
    }

    const created = data as DbProject;
    setProjects((prev) => [...prev, created]);
    selectProject(created);
    onLog(`created project ${created.index_label}`, "amber");
  };

  const handleDelete = async () => {
    if (!active) return;
    if (!window.confirm(`Delete project "${active.title}"?`)) return;

    const { error } = await supabase.from("projects").delete().eq("id", active.id);
    if (error) {
      onLog(`delete project failed: ${error.message}`, "orange");
      return;
    }

    const remaining = projects.filter((p) => p.id !== active.id);
    setProjects(remaining);
    if (remaining[0]) selectProject(remaining[0]);
    onLog(`deleted project ${active.title}`, "orange");
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 p-3">
      {/* Left 4 cols: Projects List */}
      <section className="col-span-4 bg-[#191816] border border-[#4D4840] flex flex-col min-h-0">
        <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#E5A93C] font-medium">WIN_P1 // PROJECTS_LEDGER</span>
          <span className="text-[#9C968B] tabular-nums">{projects.length} ITEMS</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-2 space-y-1.5">
          {projects.map((p) => {
            const isActive = p.id === active?.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectProject(p)}
                className={`w-full text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#22201D] border-[#C2450E] text-[#F2EFE9]"
                    : "border-transparent text-[#9C968B] hover:bg-[#22201D]/60 hover:text-[#F2EFE9]"
                }`}
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#E5A93C] tabular-nums">{p.index_label}</span>
                  <span className="text-[10px] text-[#9C968B]">{p.badge}</span>
                </div>
                <p className="text-[12px] text-[#F2EFE9] truncate mt-0.5">{p.title}</p>
              </button>
            );
          })}
        </div>
        <div className="p-2 border-t border-[#322F2A]">
          <button
            type="button"
            onClick={handleAdd}
            className="w-full py-2 border border-dashed border-[#4D4840] hover:border-[#E5A93C] text-[#9C968B] hover:text-[#E5A93C] text-[11px] cursor-pointer"
          >
            + ADD_PROJECT
          </button>
        </div>
      </section>

      {/* Right 8 cols: Project Editor */}
      <section className="col-span-8 bg-[#191816] border border-[#4D4840] flex flex-col min-h-0">
        <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#E5A93C] font-medium">WIN_P2 // PROJECT_INSPECTOR</span>
          <span className="text-[#9C968B]">LIVE SYNC → SUPABASE</span>
        </div>

        {active ? (
          <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-5 space-y-4 text-[11.5px] select-text">
            <div className="grid grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">INDEX</label>
                <input
                  value={indexLabel}
                  onChange={(e) => setIndexLabel(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
              <div className="col-span-3">
                <label className="block text-[10px] text-[#9C968B] mb-1">PROJECT TITLE</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">SUBTITLE / META</label>
                <input
                  value={meta}
                  onChange={(e) => setMeta(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">BADGE</label>
                <input
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">DESCRIPTION</label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C] resize-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">STACK FOOTER</label>
                <input
                  value={stackLabel}
                  onChange={(e) => setStackLabel(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">BUTTON LABEL</label>
                <input
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">BUTTON URL</label>
                <input
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#322F2A]">
              <button
                type="button"
                onClick={handleDelete}
                className="text-[#F06A35] hover:underline cursor-pointer"
              >
                DELETE PROJECT
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="px-4 py-2 bg-[#C2450E] hover:bg-[#F06A35] text-[#FFFFFF] font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? "SAVING..." : "SAVE PROJECT TO SUPABASE"}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

interface PhasesEditorProps {
  supabase: SupabaseClient;
  phases: DbRoadmapPhase[];
  setPhases: React.Dispatch<React.SetStateAction<DbRoadmapPhase[]>>;
  onLog: (msg: string, tone?: "normal" | "amber" | "orange") => void;
  onStatus: (msg: string) => void;
}

export function PhasesCmsPanel({
  supabase,
  phases,
  setPhases,
  onLog,
  onStatus,
}: PhasesEditorProps) {
  const [selectedId, setSelectedId] = useState(phases[0]?.id ?? "");
  const active = phases.find((p) => p.id === selectedId) ?? phases[0] ?? null;

  const [title, setTitle] = useState(active?.title ?? "");
  const [shortLabel, setShortLabel] = useState(active?.short_label ?? "");
  const [focus, setFocus] = useState(active?.focus ?? "");
  const [description, setDescription] = useState(active?.description ?? "");
  const [topicsText, setTopicsText] = useState((active?.topics ?? []).join(", "));
  const [deliverablesText, setDeliverablesText] = useState(
    (active?.deliverables ?? []).join("\n")
  );
  const [saving, setSaving] = useState(false);

  const selectPhase = (p: DbRoadmapPhase) => {
    setSelectedId(p.id);
    setTitle(p.title);
    setShortLabel(p.short_label);
    setFocus(p.focus);
    setDescription(p.description);
    setTopicsText((p.topics ?? []).join(", "));
    setDeliverablesText((p.deliverables ?? []).join("\n"));
  };

  const handleSetCurrent = async (phase: DbRoadmapPhase) => {
    setSaving(true);
    onStatus(`SWITCHING // CURRENT PHASE → ${phase.code}...`);

    // Mark earlier phases completed, target active, later upcoming
    const updates = phases.map((p) => {
      const nextStatus: DbRoadmapPhase["status"] =
        p.id === phase.id
          ? "active"
          : p.sort_order < phase.sort_order
            ? "completed"
            : "upcoming";
      return supabase
        .from("roadmap_phases")
        .update({ status: nextStatus })
        .eq("id", p.id)
        .select()
        .single();
    });

    const results = await Promise.all(updates);
    setSaving(false);

    const nextPhases = results
      .map((r) => r.data as DbRoadmapPhase | null)
      .filter((r): r is DbRoadmapPhase => r !== null)
      .sort((a, b) => a.sort_order - b.sort_order);

    if (nextPhases.length === phases.length) {
      setPhases(nextPhases);
      onLog(`set active phase -> ${phase.code} (${phase.title})`, "orange");
      onStatus(`LIVE // ${phase.code} IS NOW CURRENT`);
    }
  };

  const handleSave = async () => {
    if (!active) return;
    setSaving(true);

    const topics = topicsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    const deliverables = deliverablesText
      .split("\n")
      .map((d) => d.trim())
      .filter(Boolean);

    const { data, error } = await supabase
      .from("roadmap_phases")
      .update({
        title: title.trim(),
        short_label: shortLabel.trim(),
        focus: focus.trim(),
        description: description.trim(),
        topics,
        deliverables,
      })
      .eq("id", active.id)
      .select()
      .single();

    setSaving(false);
    if (error || !data) {
      onLog(`phase save failed: ${error?.message ?? "error"}`, "orange");
      return;
    }

    const updated = data as DbRoadmapPhase;
    setPhases((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    onLog(`updated ${updated.code}: ${updated.title}`, "amber");
    onStatus(`SAVED // ${updated.code} LIVE`);
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 p-3">
      {/* Left 4 cols */}
      <section className="col-span-4 bg-[#191816] border border-[#4D4840] flex flex-col min-h-0">
        <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#E5A93C] font-medium">WIN_R1 // ROADMAP_PHASES</span>
          <span className="text-[#9C968B]">0{phases.length} PHASES</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-2 space-y-1.5">
          {phases.map((p) => {
            const isSelected = p.id === active?.id;
            const isCurrent = p.status === "active";
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPhase(p)}
                className={`w-full text-left px-3 py-2.5 border transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#22201D] border-[#C2450E] text-[#F2EFE9]"
                    : "border-transparent text-[#9C968B] hover:bg-[#22201D]/60"
                }`}
              >
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="text-[#E5A93C]">{p.code}</span>
                  <span
                    className={
                      isCurrent
                        ? "text-[#F06A35] font-semibold"
                        : "text-[#9C968B]"
                    }
                  >
                    {p.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-[12px] text-[#F2EFE9] mt-0.5">{p.title}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right 8 cols */}
      <section className="col-span-8 bg-[#191816] border border-[#4D4840] flex flex-col min-h-0">
        <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#E5A93C] font-medium">WIN_R2 // PHASE_EDITOR</span>
          {active && active.status !== "active" ? (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSetCurrent(active)}
              className="px-2 py-0.5 bg-[#C2450E] text-[#FFFFFF] text-[10px] font-semibold cursor-pointer"
            >
              SET AS CURRENT PHASE
            </button>
          ) : (
            <span className="text-[#F06A35]">● CURRENT PHASE</span>
          )}
        </div>

        {active ? (
          <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-5 space-y-4 text-[11.5px] select-text">
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">TITLE</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">SHORT TIMELINE LABEL</label>
                <input
                  value={shortLabel}
                  onChange={(e) => setShortLabel(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[#9C968B] mb-1">FOCUS LINE</label>
                <input
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">DESCRIPTION</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C] resize-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">
                CORE TOPICS (COMMA SEPARATED)
              </label>
              <input
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">
                KEY OUTCOMES (ONE PER LINE)
              </label>
              <textarea
                rows={4}
                value={deliverablesText}
                onChange={(e) => setDeliverablesText(e.target.value)}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-2 text-[#F2EFE9] outline-none focus:border-[#E5A93C] resize-none"
              />
            </div>

            <div className="flex justify-end pt-3 border-t border-[#322F2A]">
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="px-4 py-2 bg-[#C2450E] hover:bg-[#F06A35] text-[#FFFFFF] font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? "SAVING..." : "SAVE PHASE TO SUPABASE"}
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}

interface SiteEditorProps {
  supabase: SupabaseClient;
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  onLog: (msg: string, tone?: "normal" | "amber" | "orange") => void;
  onStatus: (msg: string) => void;
}

export function SiteSettingsCmsPanel({
  supabase,
  settings,
  setSettings,
  onLog,
  onStatus,
}: SiteEditorProps) {
  const [form, setForm] = useState(settings);
  const [pillsText, setPillsText] = useState(settings.hero_pills.join(", "));
  const [codeSkillsText, setCodeSkillsText] = useState(
    settings.skills_code.join(", ")
  );
  const [videoSkillsText, setVideoSkillsText] = useState(
    settings.skills_video.join(", ")
  );
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    onStatus("SYNCING // UPDATING SITE SETTINGS...");

    const payload = {
      name: form.name.trim(),
      role_stamp: form.role_stamp.trim(),
      hero_title_top: form.hero_title_top.trim(),
      hero_title_emphasis: form.hero_title_emphasis.trim(),
      hero_title_end: form.hero_title_end.trim(),
      hero_lead: form.hero_lead.trim(),
      hero_diagram_title: form.hero_diagram_title.trim(),
      hero_pills: pillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      footer_bio: form.footer_bio.trim(),
      availability_stamp: form.availability_stamp.trim(),
      skills_code: codeSkillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      skills_video: videoSkillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      email: form.email.trim(),
      github_url: form.github_url.trim(),
      github_label: form.github_label.trim(),
      linkedin_url: form.linkedin_url.trim(),
      linkedin_label: form.linkedin_label.trim(),
      journey_start_date: form.journey_start_date.trim(),
      progress_heading: form.progress_heading.trim(),
    };

    const { data, error } = await supabase
      .from("site_settings")
      .update(payload)
      .eq("id", "main")
      .select()
      .single();

    setSaving(false);
    if (error || !data) {
      onLog(`site save failed: ${error?.message ?? "error"}`, "orange");
      onStatus("ERROR // SITE SYNC FAILED");
      return;
    }

    setSettings(data as SiteSettings);
    onLog("updated site_settings in supabase", "amber");
    onStatus("SAVED // PUBLIC SITE UPDATED LIVE");
  };

  return (
    <div className="flex-1 min-h-0 grid grid-cols-12 gap-3 p-3">
      {/* Left 6 cols: Hero & Branding */}
      <section className="col-span-6 bg-[#191816] border border-[#4D4840] flex flex-col min-h-0">
        <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#E5A93C] font-medium">WIN_S1 // HERO_&_BRANDING</span>
          <span className="text-[#9C968B]">SUPABASE: site_settings</span>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-5 space-y-3.5 text-[11.5px] select-text">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">NAME</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">
                DAY 01 START DATE (YYYY-MM-DD)
              </label>
              <input
                value={form.journey_start_date}
                onChange={(e) =>
                  setForm({ ...form, journey_start_date: e.target.value })
                }
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">HERO LINE 1</label>
              <input
                value={form.hero_title_top}
                onChange={(e) =>
                  setForm({ ...form, hero_title_top: e.target.value })
                }
                className="w-full bg-[#121110] border border-[#4D4840] px-2 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">ITALIC ACCENT</label>
              <input
                value={form.hero_title_emphasis}
                onChange={(e) =>
                  setForm({ ...form, hero_title_emphasis: e.target.value })
                }
                className="w-full bg-[#121110] border border-[#4D4840] px-2 py-1.5 text-[#F06A35] outline-none focus:border-[#E5A93C]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">HERO END</label>
              <input
                value={form.hero_title_end}
                onChange={(e) =>
                  setForm({ ...form, hero_title_end: e.target.value })
                }
                className="w-full bg-[#121110] border border-[#4D4840] px-2 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#9C968B] mb-1">HERO INTRO BIO</label>
            <textarea
              rows={3}
              value={form.hero_lead}
              onChange={(e) => setForm({ ...form, hero_lead: e.target.value })}
              className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C] resize-none"
            />
          </div>

          <div>
            <label className="block text-[10px] text-[#9C968B] mb-1">
              HERO SKILL PILLS (6 ITEMS, COMMA SEPARATED)
            </label>
            <input
              value={pillsText}
              onChange={(e) => setPillsText(e.target.value)}
              className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-[#9C968B] mb-1">
              DIAGRAM CARD TITLE
            </label>
            <input
              value={form.hero_diagram_title}
              onChange={(e) =>
                setForm({ ...form, hero_diagram_title: e.target.value })
              }
              className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
            />
          </div>
        </div>
      </section>

      {/* Right 6 cols: Footer, Skills & Links */}
      <section className="col-span-6 bg-[#191816] border border-[#4D4840] flex flex-col min-h-0">
        <div className="h-7 shrink-0 bg-[#22201D] border-b border-[#322F2A] px-2.5 flex items-center justify-between text-[11px]">
          <span className="text-[#E5A93C] font-medium">WIN_S2 // SKILLS_&_LINKS</span>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="px-2.5 py-0.5 bg-[#C2450E] hover:bg-[#F06A35] text-[#FFFFFF] text-[10px] font-semibold cursor-pointer disabled:opacity-50"
          >
            {saving ? "SAVING..." : "SAVE ALL CHANGES"}
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto stark-scroll p-5 space-y-3.5 text-[11.5px] select-text">
          <div>
            <label className="block text-[10px] text-[#9C968B] mb-1">FOOTER BIO</label>
            <textarea
              rows={2}
              value={form.footer_bio}
              onChange={(e) => setForm({ ...form, footer_bio: e.target.value })}
              className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C] resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">
                CODE SKILLS (COMMA SEPARATED)
              </label>
              <input
                value={codeSkillsText}
                onChange={(e) => setCodeSkillsText(e.target.value)}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">
                FILMMAKING SKILLS (COMMA SEPARATED)
              </label>
              <input
                value={videoSkillsText}
                onChange={(e) => setVideoSkillsText(e.target.value)}
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#9C968B] mb-1">EMAIL</label>
            <input
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">GITHUB URL</label>
              <input
                value={form.github_url}
                onChange={(e) =>
                  setForm({ ...form, github_url: e.target.value })
                }
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
            <div>
              <label className="block text-[10px] text-[#9C968B] mb-1">LINKEDIN URL</label>
              <input
                value={form.linkedin_url}
                onChange={(e) =>
                  setForm({ ...form, linkedin_url: e.target.value })
                }
                className="w-full bg-[#121110] border border-[#4D4840] px-2.5 py-1.5 text-[#F2EFE9] outline-none focus:border-[#E5A93C]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
