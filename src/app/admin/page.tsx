import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MediaAsset, Post } from "@/types/database";
import { AdminWorkstation } from "@/components/admin/AdminWorkstation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminUid = process.env.ADMIN_USER_ID;
  if (!user || !adminUid || user.id !== adminUid) {
    redirect("/admin/login");
  }

  const [{ data: postsData }, { data: mediaData }] = await Promise.all([
    supabase
      .from("posts")
      .select("*")
      .order("week_number", { ascending: false })
      .order("updated_at", { ascending: false }),
    supabase
      .from("media")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  return (
    <AdminWorkstation
      initialPosts={(postsData ?? []) as Post[]}
      initialMedia={(mediaData ?? []) as MediaAsset[]}
      operatorEmail={user.email ?? "admin"}
    />
  );
}
