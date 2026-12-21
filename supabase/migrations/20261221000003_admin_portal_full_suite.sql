-- ============================================================================
-- Admin Portal Full Suite Migration
-- Adds: academic_calendar_items, faqs, testimonials, seo_pages, email_templates,
-- admin_notifications, page_views, trash_items, content_revisions,
-- and homepage/maintenance/error/accessibility columns on website_settings.
-- ============================================================================

-- 1. ACADEMIC CALENDAR
create table if not exists public.academic_calendar_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('term', 'exam', 'pta', 'holiday', 'activity')),
  starts_at date not null,
  ends_at date,
  description text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_calendar_updated_at before update on public.academic_calendar_items
  for each row execute function public.set_updated_at();

-- 2. FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null default 'General',
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_faqs_updated_at before update on public.faqs
  for each row execute function public.set_updated_at();

-- 3. TESTIMONIALS
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_role text not null,
  quote text not null,
  photo_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

-- 4. SEO PAGES
create table if not exists public.seo_pages (
  id uuid primary key default gen_random_uuid(),
  route_path text not null unique,
  title text not null,
  meta_description text,
  og_image text,
  no_index boolean not null default false,
  updated_at timestamptz not null default now()
);
create trigger trg_seo_updated_at before update on public.seo_pages
  for each row execute function public.set_updated_at();

-- 5. EMAIL TEMPLATES
create table if not exists public.email_templates (
  id uuid primary key default gen_random_uuid(),
  template_key text not null unique,
  name text not null,
  subject text not null,
  body text not null,
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);
create trigger trg_email_tpl_updated_at before update on public.email_templates
  for each row execute function public.set_updated_at();

-- 6. ADMIN NOTIFICATIONS
create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null default 'system' check (type in ('admission', 'enquiry', 'event', 'publish', 'system')),
  title text not null,
  message text not null,
  link_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_admin_notifications_created on public.admin_notifications (is_read, created_at desc);

-- 7. WEBSITE ANALYTICS (PAGE VIEWS)
create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  device_type text not null default 'desktop' check (device_type in ('mobile', 'tablet', 'desktop')),
  referrer text,
  created_at timestamptz not null default now()
);
create index if not exists idx_page_views_created on public.page_views (created_at desc);

-- 8. TRASH / RECYCLE BIN & CONTENT REVISIONS
create table if not exists public.trash_items (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id text not null,
  title text not null,
  payload jsonb not null,
  deleted_by uuid references public.profiles(id),
  deleted_at timestamptz not null default now()
);

create table if not exists public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity text not null,
  entity_id text not null,
  title text not null,
  snapshot jsonb not null,
  changed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- 9. WEBSITE SETTINGS EXTENSIONS
alter table public.website_settings
  add column if not exists homepage_config jsonb not null default '{}'::jsonb,
  add column if not exists maintenance_mode boolean not null default false,
  add column if not exists maintenance_message text,
  add column if not exists error_pages jsonb not null default '{}'::jsonb,
  add column if not exists accessibility_config jsonb not null default '{}'::jsonb;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================
alter table public.academic_calendar_items enable row level security;
alter table public.faqs enable row level security;
alter table public.testimonials enable row level security;
alter table public.seo_pages enable row level security;
alter table public.email_templates enable row level security;
alter table public.admin_notifications enable row level security;
alter table public.page_views enable row level security;
alter table public.trash_items enable row level security;
alter table public.content_revisions enable row level security;

create policy "Public reads published calendar" on public.academic_calendar_items for select using (is_published = true or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage calendar" on public.academic_calendar_items for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads published faqs" on public.faqs for select using (is_published = true or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage faqs" on public.faqs for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads published testimonials" on public.testimonials for select using (is_published = true or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage testimonials" on public.testimonials for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads seo" on public.seo_pages for select using (true);
create policy "Admins manage seo" on public.seo_pages for all using (public.has_role(array['super_admin','admin']));

create policy "Admins manage email templates" on public.email_templates for all using (public.has_role(array['super_admin','admin']));
create policy "Staff manage notifications" on public.admin_notifications for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public can log page views" on public.page_views for insert with check (true);
create policy "Admins read page views" on public.page_views for select using (public.has_role(array['super_admin','admin']));

create policy "Admins manage trash" on public.trash_items for all using (public.has_role(array['super_admin','admin']));
create policy "Staff manage revisions" on public.content_revisions for all using (public.has_role(array['super_admin','admin','editor']));
