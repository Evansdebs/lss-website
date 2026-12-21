-- ============================================================================
-- School Website — Initial PostgreSQL Schema, Indexes, RLS & Storage Policies
-- Target: Supabase (PostgreSQL 15+)
-- Compliance: Designed with Ghana Data Protection Act, 2012 (Act 843) in mind.
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. ENUMS
do $$ begin
  create type public.admission_status as enum ('pending', 'under_review', 'approved', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.publish_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_type as enum ('image', 'video');
exception when duplicate_object then null; end $$;

-- 2. UPDATED_AT TRIGGER HELPER
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. ROLES & PROFILES
create table if not exists public.roles (
  id smallserial primary key,
  name text not null unique check (name in ('super_admin', 'admin', 'editor')),
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role_id smallint not null references public.roles(id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Helper functions for RLS (SECURITY DEFINER with fixed search_path)
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select r.name
  from public.profiles p
  join public.roles r on r.id = p.role_id
  where p.id = auth.uid() and p.is_active = true
  limit 1;
$$;

create or replace function public.has_role(allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = any(allowed_roles), false);
$$;

-- 4. ACADEMIC PROGRAMMES
create table if not exists public.academic_programmes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  level_name text not null,
  age_range text,
  overview text not null,
  subjects jsonb not null default '[]'::jsonb,
  objectives jsonb not null default '[]'::jsonb,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_programmes_updated_at before update on public.academic_programmes
  for each row execute function public.set_updated_at();

-- 5. ADMISSIONS (STRICTLY PROTECTED CHILDREN'S DATA)
create table if not exists public.admissions (
  id uuid primary key default gen_random_uuid(),
  reference_no text not null unique,
  student_full_name text not null,
  date_of_birth date not null,
  gender text not null check (gender in ('Female', 'Male')),
  nationality text not null,
  previous_school text,
  class_applying_for text not null,
  guardian_full_name text not null,
  relationship text not null,
  phone text not null,
  email text not null,
  residential_address text not null,
  additional_notes text,
  status public.admission_status not null default 'pending',
  consent_at timestamptz not null default now(),
  reviewed_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_admissions_status_created on public.admissions (status, created_at desc);
create trigger trg_admissions_updated_at before update on public.admissions
  for each row execute function public.set_updated_at();

create table if not exists public.admission_documents (
  id uuid primary key default gen_random_uuid(),
  admission_id uuid not null references public.admissions(id) on delete cascade,
  file_name text not null,
  storage_path text not null,
  mime_type text not null,
  size_bytes int not null check (size_bytes <= 5242880),
  created_at timestamptz not null default now()
);
create index if not exists idx_admission_docs_admission on public.admission_documents (admission_id);

create table if not exists public.admission_status_history (
  id uuid primary key default gen_random_uuid(),
  admission_id uuid not null references public.admissions(id) on delete cascade,
  from_status public.admission_status,
  to_status public.admission_status not null,
  changed_by uuid references public.profiles(id),
  note text,
  created_at timestamptz not null default now()
);

-- 6. NEWS & ANNOUNCEMENTS
create table if not exists public.news_categories (
  id smallserial primary key,
  name text not null unique,
  slug text not null unique
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  body text not null,
  cover_image text,
  category_id smallint references public.news_categories(id),
  is_featured boolean not null default false,
  status public.publish_status not null default 'draft',
  published_at timestamptz,
  author_id uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_news_status_pub on public.news (status, published_at desc);
create trigger trg_news_updated_at before update on public.news
  for each row execute function public.set_updated_at();

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  link_url text,
  is_active boolean not null default true,
  priority int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_announcements_updated_at before update on public.announcements
  for each row execute function public.set_updated_at();

-- 7. EVENTS
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  description text not null,
  location text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  cover_image text,
  status public.publish_status not null default 'published',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_events_starts_at on public.events (starts_at);
create trigger trg_events_updated_at before update on public.events
  for each row execute function public.set_updated_at();

-- 8. GALLERY
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  media_type public.media_type not null default 'image',
  title text not null,
  caption text,
  alt_text text not null,
  category text not null,
  storage_path text not null,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_gallery_updated_at before update on public.gallery_items
  for each row execute function public.set_updated_at();

-- 9. STAFF, DOWNLOADS, CONTACT, SETTINGS, ACTIVITY & RATE LIMITS
create table if not exists public.staff (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null,
  department text,
  bio text,
  photo_url text,
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_staff_updated_at before update on public.staff
  for each row execute function public.set_updated_at();

create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  file_path text not null,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.website_settings (
  id int primary key default 1 check (id = 1),
  school_name text not null,
  tagline text,
  address text,
  phone text,
  email text,
  whatsapp text,
  office_hours text,
  map_embed_url text,
  socials jsonb not null default '{}'::jsonb,
  stats jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger trg_settings_updated_at before update on public.website_settings
  for each row execute function public.set_updated_at();

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  action text not null,
  entity text not null,
  entity_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.rate_limits (
  key_hash text not null,
  action text not null,
  window_start timestamptz not null default now(),
  request_count int not null default 1,
  primary key (key_hash, action)
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.academic_programmes enable row level security;
alter table public.admissions enable row level security;
alter table public.admission_documents enable row level security;
alter table public.admission_status_history enable row level security;
alter table public.news_categories enable row level security;
alter table public.news enable row level security;
alter table public.announcements enable row level security;
alter table public.events enable row level security;
alter table public.gallery_items enable row level security;
alter table public.staff enable row level security;
alter table public.downloads enable row level security;
alter table public.contact_messages enable row level security;
alter table public.website_settings enable row level security;
alter table public.activity_log enable row level security;
alter table public.rate_limits enable row level security;

-- Roles & Profiles
create policy "Staff can read roles" on public.roles for select using (public.has_role(array['super_admin','admin','editor']));
create policy "Users read own profile" on public.profiles for select using (id = auth.uid() or public.has_role(array['super_admin']));
create policy "Super admin manages profiles" on public.profiles for all using (public.has_role(array['super_admin']));

-- Admissions: Public INSERT only; NEVER public SELECT. Admin & Super Admin only.
create policy "Public can submit admission" on public.admissions for insert with check (true);
create policy "Admins manage admissions" on public.admissions for select using (public.has_role(array['super_admin','admin']));
create policy "Admins update admissions" on public.admissions for update using (public.has_role(array['super_admin','admin']));
create policy "Super admin deletes admissions" on public.admissions for delete using (public.has_role(array['super_admin']));

create policy "Admins read admission docs" on public.admission_documents for select using (public.has_role(array['super_admin','admin']));
create policy "Admins read admission history" on public.admission_status_history for all using (public.has_role(array['super_admin','admin']));

-- Contact Messages: Public INSERT only; Admin+ read/manage
create policy "Public can send contact message" on public.contact_messages for insert with check (true);
create policy "Admins manage contact messages" on public.contact_messages for all using (public.has_role(array['super_admin','admin']));

-- Public Content Tables (Public read published, Editor+ manage)
create policy "Public reads news categories" on public.news_categories for select using (true);
create policy "Editors manage news categories" on public.news_categories for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads published news" on public.news for select using (status = 'published' or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage news" on public.news for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads active announcements" on public.announcements for select using (is_active = true or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage announcements" on public.announcements for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads published events" on public.events for select using (status = 'published' or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage events" on public.events for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads published gallery" on public.gallery_items for select using (is_published = true or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage gallery" on public.gallery_items for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads published staff" on public.staff for select using (is_published = true or public.has_role(array['super_admin','admin']));
create policy "Admins manage staff" on public.staff for all using (public.has_role(array['super_admin','admin']));

create policy "Public reads programmes" on public.academic_programmes for select using (is_published = true or public.has_role(array['super_admin','admin']));
create policy "Admins manage programmes" on public.academic_programmes for all using (public.has_role(array['super_admin','admin']));

create policy "Public reads public downloads" on public.downloads for select using (is_public = true or public.has_role(array['super_admin','admin','editor']));
create policy "Editors manage downloads" on public.downloads for all using (public.has_role(array['super_admin','admin','editor']));

create policy "Public reads settings" on public.website_settings for select using (true);
create policy "Super admin updates settings" on public.website_settings for all using (public.has_role(array['super_admin']));

create policy "Admins read activity log" on public.activity_log for select using (public.has_role(array['super_admin','admin']));

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================
insert into storage.buckets (id, name, public)
values
  ('public-media', 'public-media', true),
  ('admission-documents', 'admission-documents', false)
on conflict (id) do nothing;

create policy "Public read public-media" on storage.objects
  for select using (bucket_id = 'public-media');

create policy "Editors upload public-media" on storage.objects
  for insert with check (bucket_id = 'public-media' and public.has_role(array['super_admin','admin','editor']));

create policy "Admins read private admission docs" on storage.objects
  for select using (bucket_id = 'admission-documents' and public.has_role(array['super_admin','admin']));
