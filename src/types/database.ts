export type PostType = "vlog" | "essay" | "build";
export type PostStatus = "draft" | "published";

export interface PostChapter {
  time: string;
  seconds: number;
  label: string;
}

export interface Post {
  id: string;
  slug: string;
  filename: string;
  title: string;
  type: PostType;
  status: PostStatus;
  day_number: number;
  week_number: number;
  summary: string;
  content_md: string;
  video_url: string | null;
  duration: string | null;
  chapters: PostChapter[];
  tags: string[];
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  label: string;
  storage_path: string;
  public_url: string;
  alt_text: string;
  mime_type: string | null;
  size_bytes: number | null;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  name: string;
  admin_os_stamp: string;
  role_stamp: string;
  dept_stamp: string;
  hero_title_top: string;
  hero_title_emphasis: string;
  hero_title_end: string;
  hero_lead: string;
  hero_diagram_title: string;
  hero_diagram_meta: string;
  hero_pills: string[];
  footer_bio: string;
  availability_stamp: string;
  skills_code: string[];
  skills_video: string[];
  email: string;
  github_url: string;
  github_label: string;
  linkedin_url: string;
  linkedin_label: string;
  journey_start_date: string;
  progress_heading: string;
  updated_at: string;
}

export interface DbRoadmapPhase {
  id: string;
  sort_order: number;
  code: string;
  short_label: string;
  status: "active" | "upcoming" | "completed";
  title: string;
  focus: string;
  description: string;
  topics: string[];
  deliverables: string[];
  updated_at: string;
}

export interface DbProject {
  id: string;
  sort_order: number;
  index_label: string;
  title: string;
  meta: string;
  badge: string;
  description: string;
  scrubber_label: string;
  scrubber_time: string;
  chapters: { time: string; label: string; active?: boolean }[];
  stack_label: string;
  cta_label: string;
  cta_url: string;
  updated_at: string;
}
