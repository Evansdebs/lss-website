import Link from "next/link";
import { CalendarDays, Clock, FileCheck2, Images, Newspaper } from "lucide-react";
import { SampleBadge } from "@/components/ui/primitives";

const METRICS = [
  { label: "Total Applications", value: "3", href: "/admin/admissions", icon: FileCheck2 },
  { label: "Pending Review", value: "1", href: "/admin/admissions", icon: Clock },
  { label: "Published News", value: "4", href: "/admin/news", icon: Newspaper },
  { label: "Upcoming Events", value: "3", href: "/admin/events", icon: CalendarDays },
  { label: "Gallery Items", value: "9", href: "/admin/gallery", icon: Images },
];

const RECENT = [
  { action: "New admission application received (ADM-2026-482190)", time: "Sample activity" },
  { action: "Published news article: Annual Science Fair", time: "Sample activity" },
  { action: "Updated Admissions Open Day event details", time: "Sample activity" },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-muted">Quick snapshot of admissions, content, and recent activity. <SampleBadge className="ml-1" /></p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {METRICS.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              href={m.href}
              className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">{m.label}</span>
                <Icon className="size-4 text-accent-600" aria-hidden />
              </div>
              <p className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-primary">{m.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg">Recent Activity</h2>
        <ul className="mt-4 divide-y divide-line text-sm">
          {RECENT.map((r) => (
            <li key={r.action} className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <span className="font-medium text-primary">{r.action}</span>
              <span className="text-xs text-muted">{r.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
