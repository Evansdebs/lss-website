# The Living Spring School — Official Website

A modern, responsive school website and administration platform for **The Living Spring School** (Tabora, Accra, Ghana), built with Next.js (App Router), TypeScript, Tailwind CSS, Motion for React, and Supabase.

## Features
- **Public Website:** Homepage, About Us (8 pages), Academics (10 pages), Admissions (6 pages + 4-step online application form), Student Life (7 pages), News, Events (with Calendar view), Photo & Video Gallery (with Lightbox), and Contact page.
- **Online Admissions:** Multi-step validated application form with reference number generation, Ghana Data Protection Act (Act 843) consent, Supabase persistence, and Resend email notifications.
- **Administration Dashboard (`/admin`):** Role-based access control (`super_admin`, `admin`, `editor`) across 13 management modules.
- **Database & Security:** Full PostgreSQL schema with Row Level Security (RLS) and private storage for admission documents.

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

See [docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md) for Supabase setup and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for Vercel deployment.
