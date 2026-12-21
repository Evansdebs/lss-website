# Database & Supabase Setup Guide

Follow these steps to connect the school website to a live Supabase project.

## 1. Create a Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Choose a strong database password and select the region closest to Ghana (e.g., Europe West / Frankfurt).

## 2. Run the Migration & Seed
Open the **SQL Editor** in your Supabase dashboard and run:
1. `supabase/migrations/20261221000001_initial_schema.sql`
2. `supabase/seed.sql`

This creates all tables, indexes, Row Level Security (RLS) policies, and the `public-media` (public) and `admission-documents` (private) storage buckets.

## 3. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your project keys from **Project Settings → API**:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

> **Security:** Never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_` and never commit `.env.local` to Git.

## 4. Create the First Super Administrator
1. In Supabase **Authentication → Users**, create a user with your admin email and password.
2. Copy that user's UUID and run in the SQL Editor:

```sql
insert into public.profiles (id, full_name, email, role_id)
values (
  'PASTE-USER-UUID-HERE',
  'School Super Admin',
  'admin@yourschool.edu.gh',
  (select id from public.roles where name = 'super_admin')
);
```

## 5. Verify Row Level Security
- Anonymous users can **submit** admissions and contact messages, and **read** published news/events/gallery.
- Anonymous users **cannot** read `admissions`, `admission_documents`, `contact_messages`, or `profiles`.
