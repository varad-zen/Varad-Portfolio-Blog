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
