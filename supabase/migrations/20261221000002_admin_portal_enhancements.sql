-- ============================================================================
-- Admin Portal Enhancements & Additional RLS Policies
-- Adds school_info jsonb to website_settings, reply tracking to contact_messages,
-- and complete storage/activity_log/settings policies.
-- ============================================================================

alter table public.website_settings
  add column if not exists school_info jsonb not null default '{}'::jsonb;

alter table public.contact_messages
  add column if not exists replied_at timestamptz,
  add column if not exists admin_notes text;

-- Storage policies: allow Editors+ to update and delete public media
drop policy if exists "Editors update public-media" on storage.objects;
create policy "Editors update public-media" on storage.objects
  for update using (bucket_id = 'public-media' and public.has_role(array['super_admin','admin','editor']));

drop policy if exists "Editors delete public-media" on storage.objects;
create policy "Editors delete public-media" on storage.objects
  for delete using (bucket_id = 'public-media' and public.has_role(array['super_admin','admin','editor']));

-- Activity log: allow Editors+ to record audit entries
drop policy if exists "Staff can insert activity log" on public.activity_log;
create policy "Staff can insert activity log" on public.activity_log
  for insert with check (public.has_role(array['super_admin','admin','editor']));

-- Website settings: allow Admin+ to update (e.g. school_info edits by admin)
drop policy if exists "Admins update settings" on public.website_settings;
create policy "Admins update settings" on public.website_settings
  for update using (public.has_role(array['super_admin','admin']));
