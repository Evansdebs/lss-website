# Deployment Guide (Vercel + Supabase)

## 1. Prerequisites
- A Supabase project configured using `docs/DATABASE_SETUP.md`.
- A GitHub repository containing this `school-website` project.
- A Vercel account ([vercel.com](https://vercel.com)).

## 2. Deploy to Vercel
1. Click **Add New → Project** in Vercel and import your repository.
2. Add the following Environment Variables in **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` — your production domain (e.g. `https://yourschool.edu.gh`)
   - `NEXT_PUBLIC_SUPABASE_URL` — your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — your Supabase anon key
   - `SUPABASE_SERVICE_ROLE_KEY` — your Supabase service-role key (Server only)
3. Click **Deploy**.

## 3. Post-Deployment Checklist
- Verify `https://yourschool.edu.gh/sitemap.xml` and `/robots.txt`.
- Test submitting an online admission application and confirm it appears in Supabase `admissions`.
- Verify `/admin` redirects unauthenticated visitors to `/admin/login`.
- Run Google Lighthouse on mobile and desktop (target: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+).
- Replace all `Sample` content and stock photography with official school content and consented photographs.
