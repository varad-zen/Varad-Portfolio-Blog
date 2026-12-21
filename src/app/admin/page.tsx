import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  DbProject,
  DbRoadmapPhase,
  MediaAsset,
  Post,
  SiteSettings,
} from "@/types/database";
import { AdminWorkstation } from "@/components/admin/AdminWorkstation";

export const dynamic = "force-dynamic";

const FALLBACK_SITE_SETTINGS: SiteSettings = {
  id: "main",
  name: "Varad",
  admin_os_stamp: "STUDIO // ADMIN",
  role_stamp: "ENGINEERING STUDENT & FILMMAKER",
  dept_stamp: "DEPT: CODE & FILMMAKING",
  hero_title_top: "Building software,",
  hero_title_emphasis: "filming",
  hero_title_end: "the journey.",
  hero_lead: "",
  hero_diagram_title: "Portfolio & Daily Studio Log",
  hero_diagram_meta: "PHASE 01 · WEB FOUNDATIONS",
  hero_pills: [],
  footer_bio: "",
  availability_stamp: "",
  skills_code: [],
  skills_video: [],
  email: "",
  github_url: "",
  github_label: "",
  linkedin_url: "",
  linkedin_label: "",
  journey_start_date: "2026-12-22",
  progress_heading: "Documenting the craft in public",
  updated_at: new Date().toISOString(),
};

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminUid = process.env.ADMIN_USER_ID;
  if (!user || !adminUid || user.id !== adminUid) {
    redirect("/admin/login");
  }

  const [
    { data: postsData },
    { data: mediaData },
    { data: projectsData },
    { data: phasesData },
    { data: siteData },
  ] = await Promise.all([
    supabase
      .from("posts")
      .select("*")
      .order("day_number", { ascending: false })
      .order("updated_at", { ascending: false }),
    supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase
      .from("roadmap_phases")
      .select("*")
      .order("sort_order", { ascending: true }),
    supabase.from("site_settings").select("*").eq("id", "main").maybeSingle(),
  ]);

  return (
    <AdminWorkstation
      initialPosts={(postsData ?? []) as Post[]}
      initialMedia={(mediaData ?? []) as MediaAsset[]}
      initialProjects={(projectsData ?? []) as DbProject[]}
      initialPhases={(phasesData ?? []) as DbRoadmapPhase[]}
      initialSiteSettings={(siteData as SiteSettings | null) ?? FALLBACK_SITE_SETTINGS}
      operatorEmail={user.email ?? "admin"}
    />
  );
}
