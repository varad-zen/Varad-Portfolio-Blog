-- Add real day_number column to public.posts so Admin Terminal and Studio Tape stay 1-to-1 synced
alter table public.posts
  add column if not exists day_number integer not null default 1 check (day_number >= 1);

create index if not exists posts_day_order_idx
  on public.posts (status, day_number desc, published_at desc);
