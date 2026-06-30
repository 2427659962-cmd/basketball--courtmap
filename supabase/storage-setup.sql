-- ─── Storage bucket for court photos ──────────────────────────────
-- Run this in Supabase Dashboard → SQL Editor → New Query

-- 1. Create public storage bucket (5 MB per file, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'court-photos',
  'court-photos',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do nothing;

-- 2. Storage access policies
-- Anyone can read court photos
drop policy if exists "court_photos_public_read" on storage.objects;
create policy "court_photos_public_read"
on storage.objects for select
using (bucket_id = 'court-photos');

-- Authenticated users can upload
drop policy if exists "court_photos_auth_insert" on storage.objects;
create policy "court_photos_auth_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'court-photos');

-- Authenticated users can delete their uploads (optional cleanup)
drop policy if exists "court_photos_auth_delete" on storage.objects;
create policy "court_photos_auth_delete"
on storage.objects for delete to authenticated
using (bucket_id = 'court-photos');

-- 3. RLS: allow authenticated users to update court photos column
drop policy if exists "courts_auth_update_photos" on public.courts;
create policy "courts_auth_update_photos"
on public.courts for update to authenticated
using (true)
with check (true);
