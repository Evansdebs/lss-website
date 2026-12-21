import Link from "next/link";
import { CalendarDays, Clock, FileCheck2, Images, Mail, Newspaper } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createSupabaseServerClient();

  let totalAdmissions = 0;
  let pendingAdmissions = 0;
  let unreadEnquiries = 0;
  let publishedNews = 0;
  let upcomingEvents = 0;
  let galleryItems = 0;
  let recentActivity: { id: string; action: string; entity: string; created_at: string; actor_name: string }[] = [];
  const configured = Boolean(supabase);

  if (supabase) {
    const nowIso = new Date().toISOString();
    const [
      admTotalRes,
      admPendingRes,
      enqUnreadRes,
      newsPubRes,
      evtUpRes,
      galRes,
      actRes,
    ] = await Promise.all([
      supabase.from("admissions").select("id", { count: "exact", head: true }),
      supabase.from("admissions").select("id", { count: "exact", head: true }).eq("status", "pending"),
      supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("is_read", false),
      supabase.from("news").select("id", { count: "exact", head: true }).eq("status", "published"),
      supabase.from("events").select("id", { count: "exact", head: true }).eq("status", "published").gte("starts_at", nowIso),
      supabase.from("gallery_items").select("id", { count: "exact", head: true }),
      supabase
        .from("activity_log")
        .select("id, action, entity, created_at, profiles(full_name)")
        .order("created_at", { ascending: false })
        .limit(15),
    ]);

    totalAdmissions = admTotalRes.count ?? 0;
    pendingAdmissions = admPendingRes.count ?? 0;
    unreadEnquiries = enqUnreadRes.count ?? 0;
    publishedNews = newsPubRes.count ?? 0;
    upcomingEvents = evtUpRes.count ?? 0;
    galleryItems = galRes.count ?? 0;

    if (actRes.data) {
      recentActivity = actRes.data.map((row) => {
        const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
        return {
          id: row.id,
          action: row.action,
          entity: row.entity,
          created_at: row.created_at,
          actor_name: prof?.full_name ?? "System",
        };
      });
    }
  }

  const metrics = [
    { label: "Total Applications", value: totalAdmissions, href: "/admin/admissions", icon: FileCheck2 },
    { label: "Pending Review", value: pendingAdmissions, href: "/admin/admissions", icon: Clock },
    { label: "Unread Enquiries", value: unreadEnquiries, href: "/admin/enquiries", icon: Mail },
    { label: "Published News", value: publishedNews, href: "/admin/news", icon: Newspaper },
    { label: "Upcoming Events", value: upcomingEvents, href: "/admin/events", icon: CalendarDays },
    { label: "Gallery Items", value: galleryItems, href: "/admin/gallery", icon: Images },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-muted">
          Live snapshot of admissions, enquiries, published content, and recent admin activity.
        </p>
      </div>

      {!configured && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase environment variables are not configured yet. Add{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">SUPABASE_SERVICE_ROLE_KEY</code> to{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-xs">.env.local</code> to connect your live database.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              href={m.href}
              className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">{m.label}</span>
                <Icon className="size-4 shrink-0 text-accent-600" aria-hidden />
              </div>
              <p className="mt-3 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-primary">{m.value}</p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg">Recent Activity</h2>
          <Link href="/admin/users" className="text-xs font-semibold text-primary hover:text-accent-600">
            Audit Log →
          </Link>
        </div>
        {recentActivity.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No admin activity recorded yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line text-sm">
            {recentActivity.map((r) => (
              <li key={r.id} className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
                <div>
                  <span className="font-medium text-primary">{r.action}</span>
                  <span className="ml-2 text-xs text-muted">by {r.actor_name}</span>
                </div>
                <span className="text-xs text-muted">
                  {formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
