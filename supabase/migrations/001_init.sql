-- Portfolio & Learning Log Schema (Varad)
-- Admin UID: d2aea477-c2c8-4248-b9a2-9ed2c2a2a796

create extension if not exists pgcrypto;

-- 1. Posts table (Vlogs, Essays, Builds)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  filename text not null unique,
  title text not null,
  type text not null default 'vlog' check (type in ('vlog', 'essay', 'build')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  week_number integer not null default 1 check (week_number >= 1),
  summary text not null default '',
  content_md text not null default '',
  video_url text,
  duration text,
  chapters jsonb not null default '[]'::jsonb,
  tags text[] not null default '{}'::text[],
  is_featured boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists posts_published_order_idx
  on public.posts (status, week_number desc, published_at desc);

-- 2. Media table (linked to Supabase Storage 'media' bucket)
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  storage_path text not null unique,
  public_url text not null,
  alt_text text not null default '',
  mime_type text,
  size_bytes bigint,
  created_at timestamptz not null default now()
);

create index if not exists media_created_at_idx
  on public.media (created_at desc);

-- 3. Automatic updated_at trigger (safe search_path)
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row
  execute function public.set_updated_at();

-- 4. Enable Row Level Security
alter table public.posts enable row level security;
alter table public.media enable row level security;

-- 5. RLS Policies for public.posts
drop policy if exists "Anon can view published posts" on public.posts;
create policy "Anon can view published posts"
  on public.posts
  for select
  to anon
  using (status = 'published');

drop policy if exists "Authenticated can view published or admin all posts" on public.posts;
create policy "Authenticated can view published or admin all posts"
  on public.posts
  for select
  to authenticated
  using (
    status = 'published'
    or (select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid
  );

drop policy if exists "Admin can insert posts" on public.posts;
create policy "Admin can insert posts"
  on public.posts
  for insert
  to authenticated
  with check ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid);

drop policy if exists "Admin can update posts" on public.posts;
create policy "Admin can update posts"
  on public.posts
  for update
  to authenticated
  using ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid)
  with check ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid);

drop policy if exists "Admin can delete posts" on public.posts;
create policy "Admin can delete posts"
  on public.posts
  for delete
  to authenticated
  using ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid);

-- 6. RLS Policies for public.media
drop policy if exists "Public can view media metadata" on public.media;
create policy "Public can view media metadata"
  on public.media
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admin can insert media metadata" on public.media;
create policy "Admin can insert media metadata"
  on public.media
  for insert
  to authenticated
  with check ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid);

drop policy if exists "Admin can update media metadata" on public.media;
create policy "Admin can update media metadata"
  on public.media
  for update
  to authenticated
  using ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid)
  with check ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid);

drop policy if exists "Admin can delete media metadata" on public.media;
create policy "Admin can delete media metadata"
  on public.media
  for delete
  to authenticated
  using ((select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid);

-- 7. Storage bucket 'media' + Storage RLS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read media files" on storage.objects;
create policy "Public can read media files"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'media');

drop policy if exists "Admin can upload media files" on storage.objects;
create policy "Admin can upload media files"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'media'
    and (select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid
  );

drop policy if exists "Admin can update media files" on storage.objects;
create policy "Admin can update media files"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'media'
    and (select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid
  )
  with check (
    bucket_id = 'media'
    and (select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid
  );

drop policy if exists "Admin can delete media files" on storage.objects;
create policy "Admin can delete media files"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'media'
    and (select auth.uid()) = 'd2aea477-c2c8-4248-b9a2-9ed2c2a2a796'::uuid
  );
