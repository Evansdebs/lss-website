"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import {
  Bell, CheckCheck, Copy, Download, ExternalLink, Globe, KeyRound,
  Monitor, Plus, ShieldAlert, Smartphone, Tablet, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/form-controls";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { resolveHomepageConfig, type FullHomepageConfig, type HomepageFeatureItem } from "@/lib/site-content";
import { deletePublicMediaAction } from "@/server/actions/admin";
import {
  changePasswordAction, deleteNotificationAction, deleteSeoPageAction, deleteTrashItemAction,
  exportBackupAction, markAllNotificationsReadAction, markNotificationReadAction,
  updateHomepageConfigAction, updateSystemConfigAction, upsertEmailTemplateAction, upsertSeoPageAction,
  type HomepageConfig,
} from "@/server/actions/admin-suite";
import { cn } from "@/lib/utils";

// ============================================================================
// 1. ANALYTICS DASHBOARD
// ============================================================================
export function AnalyticsDashboard({
  totalViews, dailyViews, weeklyViews, monthlyViews, topPages, devices, referrers,
  admissionsCount, downloadsCount,
}: {
  totalViews: number;
  dailyViews: number;
  weeklyViews: number;
  monthlyViews: number;
  topPages: { path: string; count: number }[];
  devices: { desktop: number; mobile: number; tablet: number };
  referrers: { source: string; count: number }[];
  admissionsCount: number;
  downloadsCount: number;
}) {
  const deviceTotal = Math.max(1, devices.desktop + devices.mobile + devices.tablet);
  const pct = (n: number) => Math.round((n / deviceTotal) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl">Website Analytics &amp; Reports</h1>
        <p className="mt-1 text-sm text-muted">Traffic overview, popular pages, device breakdown, and conversions.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Page Views", value: totalViews },
          { label: "Last 24 Hours", value: dailyViews },
          { label: "Last 7 Days", value: weeklyViews },
          { label: "Last 30 Days", value: monthlyViews },
        ].map((c) => (
          <div key={c.label} className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{c.label}</p>
            <p className="mt-2 font-[family-name:var(--font-heading)] text-3xl font-extrabold text-primary">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-base font-bold text-primary">Device Breakdown</h2>
          <div className="mt-4 space-y-3 text-sm">
            {[
              { label: "Desktop", count: devices.desktop, icon: Monitor },
              { label: "Mobile", count: devices.mobile, icon: Smartphone },
              { label: "Tablet", count: devices.tablet, icon: Tablet },
            ].map((d) => {
              const Icon = d.icon;
              return (
                <div key={d.label} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-medium text-primary"><Icon className="size-4 text-accent-600" /> {d.label}</span>
                    <span className="text-xs text-muted">{d.count} ({pct(d.count)}%)</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-bg">
                    <div className="h-full bg-primary" style={{ width: `${pct(d.count)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-base font-bold text-primary">Most Visited Pages</h2>
          {topPages.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No page view data recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line text-sm">
              {topPages.map((p) => (
                <li key={p.path} className="flex items-center justify-between py-2">
                  <span className="truncate font-mono text-xs text-primary">{p.path}</span>
                  <span className="font-semibold text-muted">{p.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-base font-bold text-primary">Traffic Sources &amp; Conversions</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between rounded-lg bg-bg px-3 py-2">
              <span>Admission Applications</span>
              <strong className="text-primary">{admissionsCount}</strong>
            </div>
            <div className="flex justify-between rounded-lg bg-bg px-3 py-2">
              <span>Published Downloads</span>
              <strong className="text-primary">{downloadsCount}</strong>
            </div>
          </div>
          {referrers.length > 0 && (
            <ul className="mt-4 divide-y divide-line text-xs">
              {referrers.map((r) => (
                <li key={r.source} className="flex justify-between py-1.5">
                  <span className="truncate text-primary">{r.source}</span>
                  <span className="text-muted">{r.count}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. HOMEPAGE MANAGEMENT (COMPLETE TEXT & IMAGE CONTROL)
// ============================================================================
const SECTION_TOGGLES: { key: keyof FullHomepageConfig; label: string }[] = [
  { key: "show_welcome", label: "Welcome & Headteacher Section" },
  { key: "show_why_choose_us", label: "Why Choose Us" },
  { key: "show_programmes", label: "Academic Programmes" },
  { key: "show_stats", label: "Statistics Counter Band" },
  { key: "show_facilities", label: "Facilities Showcase" },
  { key: "show_student_life", label: "Student Life" },
  { key: "show_news", label: "Latest News" },
  { key: "show_events", label: "Upcoming Events" },
  { key: "show_testimonials", label: "Testimonials" },
  { key: "show_cta", label: "Admissions Call-To-Action" },
];

const FEATURE_ICONS: HomepageFeatureItem["icon"][] = [
  "GraduationCap", "Users", "Building2", "Sprout", "ShieldCheck", "Trophy",
];

type HomeTab = "hero" | "welcome" | "why" | "facilities" | "student_life" | "headings" | "cta" | "visibility";

export function HomepageManager({ initial }: { initial: HomepageConfig }) {
  const router = useRouter();
  const [cfg, setCfg] = useState<FullHomepageConfig>(() => resolveHomepageConfig(initial));
  const [tab, setTab] = useState<HomeTab>("hero");
  const [saving, setSaving] = useState(false);

  const persistConfig = async (nextCfg: FullHomepageConfig, successMsg = "Homepage content & images saved") => {
    setSaving(true);
    try {
      const res = await updateHomepageConfigAction(nextCfg as unknown as HomepageConfig);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(successMsg);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    await persistConfig(cfg);
  };

  const tabs: { id: HomeTab; label: string }[] = [
    { id: "hero", label: "Hero Banner" },
    { id: "welcome", label: "Welcome Section" },
    { id: "why", label: "Why Choose Us" },
    { id: "facilities", label: "Facilities" },
    { id: "student_life", label: "Student Life" },
    { id: "headings", label: "Section Headings" },
    { id: "cta", label: "Admissions CTA" },
    { id: "visibility", label: "Show / Hide" },
  ];

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Homepage Management</h1>
          <p className="mt-1 text-sm text-muted">
            Edit every headline, description, card, button, image, and section on the homepage.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-line bg-white px-4 text-xs font-semibold text-primary hover:bg-bg"
          >
            Preview Homepage <ExternalLink className="size-3.5" />
          </a>
          <Button type="submit" variant="gold" size="sm" disabled={saving}>
            {saving ? "Saving…" : "Save Homepage"}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-line bg-white p-2 shadow-[var(--shadow-soft)]">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-xl px-3.5 py-2 text-xs font-semibold transition",
              tab === t.id ? "bg-primary text-white" : "text-muted hover:bg-bg hover:text-primary",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "hero" && (
        <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
          <h2 className="text-lg md:col-span-2">Hero Banner</h2>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Eyebrow Text (blank = Welcome to School Name)</label>
            <Input value={cfg.hero_eyebrow} onChange={(e) => setCfg({ ...cfg, hero_eyebrow: e.target.value })} placeholder="Welcome to Our School" className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Gold Highlighted Word</label>
            <Input value={cfg.hero_accent_word} onChange={(e) => setCfg({ ...cfg, hero_accent_word: e.target.value })} placeholder="confident" className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-semibold text-primary">Hero Headline</label>
            <Input value={cfg.hero_title} onChange={(e) => setCfg({ ...cfg, hero_title: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-semibold text-primary">Hero Description / Subtitle</label>
            <Textarea value={cfg.hero_subtitle} onChange={(e) => setCfg({ ...cfg, hero_subtitle: e.target.value })} rows={3} />
          </div>
          <div className="md:col-span-2">
            <FileUploadField
              label="Hero Background Image"
              value={cfg.hero_image}
              onChange={(v) => setCfg((p) => ({ ...p, hero_image: v }))}
              onUploaded={(v) => {
                const next = { ...cfg, hero_image: v };
                setCfg(next);
                return persistConfig(next, "Hero image uploaded & saved to homepage");
              }}
              folder="hero"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Primary Button Label</label>
            <Input value={cfg.cta_primary_label} onChange={(e) => setCfg({ ...cfg, cta_primary_label: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Primary Button Link</label>
            <Input value={cfg.cta_primary_href} onChange={(e) => setCfg({ ...cfg, cta_primary_href: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Secondary Button Label</label>
            <Input value={cfg.cta_secondary_label} onChange={(e) => setCfg({ ...cfg, cta_secondary_label: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Secondary Button Link</label>
            <Input value={cfg.cta_secondary_href} onChange={(e) => setCfg({ ...cfg, cta_secondary_href: e.target.value })} className="min-h-11 text-sm" />
          </div>
        </div>
      )}

      {tab === "welcome" && (
        <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
          <div className="md:col-span-2">
            <h2 className="text-lg">Welcome Section</h2>
            <p className="mt-1 text-xs text-muted">
              Note: The welcome body narrative, mission, and headteacher name/photo/quote are pulled automatically from{" "}
              <Link href="/admin/school-info" className="font-semibold text-primary underline">School Information</Link>.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Eyebrow (blank = Welcome to School Name)</label>
            <Input value={cfg.welcome_eyebrow} onChange={(e) => setCfg({ ...cfg, welcome_eyebrow: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Section Heading</label>
            <Input value={cfg.welcome_heading} onChange={(e) => setCfg({ ...cfg, welcome_heading: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="md:col-span-2">
            <FileUploadField
              label="Welcome Feature Image"
              value={cfg.welcome_image}
              onChange={(v) => setCfg((p) => ({ ...p, welcome_image: v }))}
              onUploaded={(v) => {
                const next = { ...cfg, welcome_image: v };
                setCfg(next);
                return persistConfig(next, "Welcome image uploaded & saved to homepage");
              }}
              folder="hero"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Button Label</label>
            <Input value={cfg.welcome_cta_label} onChange={(e) => setCfg({ ...cfg, welcome_cta_label: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Button Link</label>
            <Input value={cfg.welcome_cta_href} onChange={(e) => setCfg({ ...cfg, welcome_cta_href: e.target.value })} className="min-h-11 text-sm" />
          </div>
        </div>
      )}

      {tab === "why" && (
        <div className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-lg">Why Choose Us</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Eyebrow</label>
              <Input value={cfg.why_eyebrow} onChange={(e) => setCfg({ ...cfg, why_eyebrow: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Heading</label>
              <Input value={cfg.why_title} onChange={(e) => setCfg({ ...cfg, why_title: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-sm font-semibold text-primary">Subtitle / Description</label>
              <Input value={cfg.why_description} onChange={(e) => setCfg({ ...cfg, why_description: e.target.value })} className="min-h-11 text-sm" />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-primary">Feature Cards ({cfg.why_items.length})</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCfg({
                    ...cfg,
                    why_items: [...cfg.why_items, { icon: "GraduationCap", title: "New Reason", text: "" }],
                  })
                }
              >
                <Plus className="size-3.5" /> Add Card
              </Button>
            </div>
            {cfg.why_items.map((item, idx) => (
              <div key={idx} className="grid gap-2 rounded-xl border border-line bg-bg/40 p-3 sm:grid-cols-12">
                <Select
                  value={item.icon}
                  onChange={(e) => {
                    const why_items = cfg.why_items.map((it, i) =>
                      i === idx ? { ...it, icon: e.target.value as HomepageFeatureItem["icon"] } : it,
                    );
                    setCfg({ ...cfg, why_items });
                  }}
                  className="min-h-10 py-1.5 text-xs sm:col-span-3"
                >
                  {FEATURE_ICONS.map((ic) => (
                    <option key={ic} value={ic}>{ic}</option>
                  ))}
                </Select>
                <Input
                  value={item.title}
                  placeholder="Card Title"
                  onChange={(e) => {
                    const why_items = cfg.why_items.map((it, i) => (i === idx ? { ...it, title: e.target.value } : it));
                    setCfg({ ...cfg, why_items });
                  }}
                  className="min-h-10 text-sm sm:col-span-3"
                />
                <div className="flex gap-2 sm:col-span-6">
                  <Input
                    value={item.text}
                    placeholder="Card Description"
                    onChange={(e) => {
                      const why_items = cfg.why_items.map((it, i) => (i === idx ? { ...it, text: e.target.value } : it));
                      setCfg({ ...cfg, why_items });
                    }}
                    className="min-h-10 flex-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setCfg({ ...cfg, why_items: cfg.why_items.filter((_, i) => i !== idx) })}
                    className="rounded-lg p-2 text-muted hover:text-red-600"
                    aria-label="Remove card"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "facilities" && (
        <div className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-lg">Facilities Showcase</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Eyebrow</label>
              <Input value={cfg.facilities_eyebrow} onChange={(e) => setCfg({ ...cfg, facilities_eyebrow: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Heading</label>
              <Input value={cfg.facilities_title} onChange={(e) => setCfg({ ...cfg, facilities_title: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Button Label</label>
              <Input value={cfg.facilities_cta_label} onChange={(e) => setCfg({ ...cfg, facilities_cta_label: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Button Link</label>
              <Input value={cfg.facilities_cta_href} onChange={(e) => setCfg({ ...cfg, facilities_cta_href: e.target.value })} className="min-h-11 text-sm" />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-primary">Facility Cards ({cfg.facilities_items.length})</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCfg({
                    ...cfg,
                    facilities_items: [...cfg.facilities_items, { title: "New Facility", text: "", image: "" }],
                  })
                }
              >
                <Plus className="size-3.5" /> Add Facility
              </Button>
            </div>
            {cfg.facilities_items.map((item, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-line bg-bg/40 p-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={item.title}
                    placeholder="Facility Title"
                    onChange={(e) => {
                      const facilities_items = cfg.facilities_items.map((it, i) =>
                        i === idx ? { ...it, title: e.target.value } : it,
                      );
                      setCfg({ ...cfg, facilities_items });
                    }}
                    className="min-h-10 text-sm"
                  />
                  <div className="flex gap-2">
                    <Input
                      value={item.text}
                      placeholder="Short caption"
                      onChange={(e) => {
                        const facilities_items = cfg.facilities_items.map((it, i) =>
                          i === idx ? { ...it, text: e.target.value } : it,
                        );
                        setCfg({ ...cfg, facilities_items });
                      }}
                      className="min-h-10 flex-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCfg({ ...cfg, facilities_items: cfg.facilities_items.filter((_, i) => i !== idx) })
                      }
                      className="rounded-lg p-2 text-muted hover:text-red-600"
                      aria-label="Remove facility"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <FileUploadField
                  label="Facility Image"
                  value={item.image}
                  onChange={(url) => {
                    const facilities_items = cfg.facilities_items.map((it, i) =>
                      i === idx ? { ...it, image: url } : it,
                    );
                    setCfg((p) => ({ ...p, facilities_items }));
                  }}
                  onUploaded={(url) => {
                    const facilities_items = cfg.facilities_items.map((it, i) =>
                      i === idx ? { ...it, image: url } : it,
                    );
                    const next = { ...cfg, facilities_items };
                    setCfg(next);
                    return persistConfig(next, "Facility image uploaded & saved");
                  }}
                  folder="facilities"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "student_life" && (
        <div className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-lg">Student Life Section</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Eyebrow</label>
              <Input value={cfg.student_life_eyebrow} onChange={(e) => setCfg({ ...cfg, student_life_eyebrow: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Heading</label>
              <Input value={cfg.student_life_title} onChange={(e) => setCfg({ ...cfg, student_life_title: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <label className="block text-sm font-semibold text-primary">Description</label>
              <Textarea rows={2} value={cfg.student_life_description} onChange={(e) => setCfg({ ...cfg, student_life_description: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Button Label</label>
              <Input value={cfg.student_life_cta_label} onChange={(e) => setCfg({ ...cfg, student_life_cta_label: e.target.value })} className="min-h-11 text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-primary">Button Link</label>
              <Input value={cfg.student_life_cta_href} onChange={(e) => setCfg({ ...cfg, student_life_cta_href: e.target.value })} className="min-h-11 text-sm" />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-primary">Activity Cards ({cfg.student_life_items.length})</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCfg({
                    ...cfg,
                    student_life_items: [
                      ...cfg.student_life_items,
                      { title: "New Activity", href: "/student-life", image: "" },
                    ],
                  })
                }
              >
                <Plus className="size-3.5" /> Add Activity Card
              </Button>
            </div>
            {cfg.student_life_items.map((item, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-line bg-bg/40 p-4">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={item.title}
                    placeholder="Activity Title"
                    onChange={(e) => {
                      const student_life_items = cfg.student_life_items.map((it, i) =>
                        i === idx ? { ...it, title: e.target.value } : it,
                      );
                      setCfg({ ...cfg, student_life_items });
                    }}
                    className="min-h-10 text-sm"
                  />
                  <div className="flex gap-2">
                    <Input
                      value={item.href}
                      placeholder="Link URL (e.g. /student-life/sports)"
                      onChange={(e) => {
                        const student_life_items = cfg.student_life_items.map((it, i) =>
                          i === idx ? { ...it, href: e.target.value } : it,
                        );
                        setCfg({ ...cfg, student_life_items });
                      }}
                      className="min-h-10 flex-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCfg({
                          ...cfg,
                          student_life_items: cfg.student_life_items.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-lg p-2 text-muted hover:text-red-600"
                      aria-label="Remove activity"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <FileUploadField
                  label="Activity Image"
                  value={item.image}
                  onChange={(url) => {
                    const student_life_items = cfg.student_life_items.map((it, i) =>
                      i === idx ? { ...it, image: url } : it,
                    );
                    setCfg((p) => ({ ...p, student_life_items }));
                  }}
                  onUploaded={(url) => {
                    const student_life_items = cfg.student_life_items.map((it, i) =>
                      i === idx ? { ...it, image: url } : it,
                    );
                    const next = { ...cfg, student_life_items };
                    setCfg(next);
                    return persistConfig(next, "Activity image uploaded & saved");
                  }}
                  folder="student-life"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "headings" && (
        <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-3">
          <h2 className="text-lg md:col-span-3">Programmes, News, Events &amp; Testimonials Headings</h2>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Programmes Eyebrow</label>
            <Input value={cfg.programmes_eyebrow} onChange={(e) => setCfg({ ...cfg, programmes_eyebrow: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Programmes Heading</label>
            <Input value={cfg.programmes_title} onChange={(e) => setCfg({ ...cfg, programmes_title: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Programmes Button Label</label>
            <Input value={cfg.programmes_cta_label} onChange={(e) => setCfg({ ...cfg, programmes_cta_label: e.target.value })} className="min-h-10 text-sm" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">News Eyebrow</label>
            <Input value={cfg.news_eyebrow} onChange={(e) => setCfg({ ...cfg, news_eyebrow: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">News Heading</label>
            <Input value={cfg.news_title} onChange={(e) => setCfg({ ...cfg, news_title: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">News Button Label</label>
            <Input value={cfg.news_cta_label} onChange={(e) => setCfg({ ...cfg, news_cta_label: e.target.value })} className="min-h-10 text-sm" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Events Eyebrow</label>
            <Input value={cfg.events_eyebrow} onChange={(e) => setCfg({ ...cfg, events_eyebrow: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Events Heading</label>
            <Input value={cfg.events_title} onChange={(e) => setCfg({ ...cfg, events_title: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Events Button Label</label>
            <Input value={cfg.events_cta_label} onChange={(e) => setCfg({ ...cfg, events_cta_label: e.target.value })} className="min-h-10 text-sm" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-muted">Testimonials Eyebrow</label>
            <Input value={cfg.testimonials_eyebrow} onChange={(e) => setCfg({ ...cfg, testimonials_eyebrow: e.target.value })} className="min-h-10 text-sm" />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-xs font-semibold text-muted">Testimonials Heading</label>
            <Input value={cfg.testimonials_title} onChange={(e) => setCfg({ ...cfg, testimonials_title: e.target.value })} className="min-h-10 text-sm" />
          </div>
        </div>
      )}

      {tab === "cta" && (
        <div className="grid gap-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] md:grid-cols-2">
          <h2 className="text-lg md:col-span-2">Admissions Call-To-Action Banner</h2>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Eyebrow</label>
            <Input value={cfg.cta_eyebrow} onChange={(e) => setCfg({ ...cfg, cta_eyebrow: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Heading</label>
            <Input value={cfg.cta_heading} onChange={(e) => setCfg({ ...cfg, cta_heading: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-semibold text-primary">Description</label>
            <Textarea rows={2} value={cfg.cta_description} onChange={(e) => setCfg({ ...cfg, cta_description: e.target.value })} />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-sm font-semibold text-primary">Highlight Bullet Points (one per line)</label>
            <Textarea
              rows={4}
              value={cfg.cta_bullets.join("\n")}
              onChange={(e) =>
                setCfg({ ...cfg, cta_bullets: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean) })
              }
            />
          </div>
          <div className="md:col-span-2">
            <FileUploadField
              label="CTA Background Image"
              value={cfg.cta_image}
              onChange={(v) => setCfg((p) => ({ ...p, cta_image: v }))}
              onUploaded={(v) => {
                const next = { ...cfg, cta_image: v };
                setCfg(next);
                return persistConfig(next, "CTA image uploaded & saved to homepage");
              }}
              folder="hero"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Primary Button Label</label>
            <Input value={cfg.cta_btn1_label} onChange={(e) => setCfg({ ...cfg, cta_btn1_label: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Primary Button Link</label>
            <Input value={cfg.cta_btn1_href} onChange={(e) => setCfg({ ...cfg, cta_btn1_href: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Secondary Button Label</label>
            <Input value={cfg.cta_btn2_label} onChange={(e) => setCfg({ ...cfg, cta_btn2_label: e.target.value })} className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Secondary Button Link</label>
            <Input value={cfg.cta_btn2_href} onChange={(e) => setCfg({ ...cfg, cta_btn2_href: e.target.value })} className="min-h-11 text-sm" />
          </div>
        </div>
      )}

      {tab === "visibility" && (
        <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-lg">Section Visibility</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SECTION_TOGGLES.map((s) => (
              <label key={s.key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-bg/50 px-4 py-3 text-sm font-medium text-primary">
                <input
                  type="checkbox"
                  checked={Boolean(cfg[s.key])}
                  onChange={(e) => setCfg({ ...cfg, [s.key]: e.target.checked })}
                  className="size-4"
                />
                {s.label}
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <Button type="submit" variant="gold" disabled={saving}>{saving ? "Saving…" : "Save Homepage"}</Button>
      </div>
    </form>
  );
}

// ============================================================================
// 3. SEO MANAGEMENT
// ============================================================================
export type SeoPageRow = {
  id: string;
  route_path: string;
  title: string;
  meta_description: string | null;
  og_image: string | null;
  no_index: boolean;
};

export function SeoManager({ initialRows }: { initialRows: SeoPageRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);
  const [routePath, setRoutePath] = useState("/");
  const [title, setTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [noIndex, setNoIndex] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const loadRow = (r: SeoPageRow) => {
    setEditingId(r.id);
    setRoutePath(r.route_path);
    setTitle(r.title);
    setMetaDesc(r.meta_description ?? "");
    setOgImage(r.og_image ?? "");
    setNoIndex(r.no_index);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertSeoPageAction({ id: editingId, route_path: routePath, title, meta_description: metaDesc, og_image: ogImage, no_index: noIndex });
      if (!res.ok) return toast.error(res.error);
      toast.success("SEO settings saved");
      setEditingId(undefined);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    const res = await deleteSeoPageAction(id);
    if (!res.ok) return toast.error(res.error);
    setRows((p) => p.filter((x) => x.id !== id));
    toast.success("SEO entry deleted");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl">SEO Management</h1>
        <p className="mt-1 text-sm text-muted">Manage page titles, meta descriptions, Open Graph images, and search indexing.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={save} className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
          <h2 className="text-lg">{editingId ? "Edit Page SEO" : "Add / Update Page SEO"}</h2>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Page Route</label>
            <Input value={routePath} onChange={(e) => setRoutePath(e.target.value)} placeholder="/about" required className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Meta Title</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="About Us | School Name" required className="min-h-11 text-sm" />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-primary">Meta Description</label>
            <Textarea value={metaDesc} onChange={(e) => setMetaDesc(e.target.value)} rows={3} placeholder="150–160 characters recommended…" />
          </div>
          <FileUploadField label="Social Sharing (OG) Image" value={ogImage} onChange={setOgImage} folder="seo" />
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-primary">
            <input type="checkbox" checked={noIndex} onChange={(e) => setNoIndex(e.target.checked)} className="size-4" />
            Hide from search engines (noindex)
          </label>
          <div className="flex justify-end gap-2">
            {editingId && <Button type="button" variant="outline" size="sm" onClick={() => setEditingId(undefined)}>Cancel</Button>}
            <Button type="submit" variant="gold" size="sm" disabled={saving}>{saving ? "Saving…" : "Save SEO"}</Button>
          </div>
        </form>

        <div className="space-y-4">
          <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Google Search Preview</p>
            <div className="mt-3 space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted"><Globe className="size-3.5" /> https://yourschool.edu.gh{routePath || "/"}</p>
              <p className="text-lg font-semibold text-blue-700">{title || "Page Title Preview"}</p>
              <p className="text-sm text-muted">{metaDesc || "Meta description preview will appear here."}</p>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <h2 className="text-base font-bold text-primary">Configured Pages ({rows.length})</h2>
            <ul className="mt-3 divide-y divide-line text-sm">
              {rows.map((r) => (
                <li key={r.id} className="flex items-center justify-between py-2.5">
                  <button type="button" onClick={() => loadRow(r)} className="text-left hover:underline">
                    <span className="font-mono text-xs font-semibold text-primary">{r.route_path}</span>
                    <span className="block text-xs text-muted">{r.title}</span>
                  </button>
                  <button type="button" onClick={() => remove(r.id)} className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete SEO">
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. NOTIFICATION CENTRE
// ============================================================================
export type NotificationRow = {
  id: string;
  type: string;
  title: string;
  message: string;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
};

export function NotificationsManager({ initialRows }: { initialRows: NotificationRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initialRows);

  const markAll = async () => {
    const res = await markAllNotificationsReadAction();
    if (!res.ok) return toast.error(res.error);
    setRows((p) => p.map((r) => ({ ...r, is_read: true })));
    toast.success("All notifications marked as read");
    router.refresh();
  };

  const toggle = async (r: NotificationRow) => {
    const res = await markNotificationReadAction(r.id, !r.is_read);
    if (!res.ok) return toast.error(res.error);
    setRows((p) => p.map((x) => (x.id === r.id ? { ...x, is_read: !r.is_read } : x)));
  };

  const remove = async (id: string) => {
    const res = await deleteNotificationAction(id);
    if (!res.ok) return toast.error(res.error);
    setRows((p) => p.filter((x) => x.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl">Notification Centre</h1>
          <p className="mt-1 text-sm text-muted">Alerts for new admissions, contact enquiries, events, and published content.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={markAll} disabled={rows.every((r) => r.is_read)}>
          <CheckCheck className="size-4" /> Mark All Read
        </Button>
      </div>

      <div className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        {rows.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">No notifications yet.</p>
        ) : (
          rows.map((r) => (
            <div key={r.id} className={cn("flex items-start justify-between gap-4 p-5", !r.is_read && "bg-accent-100/25")}>
              <div className="flex gap-3">
                <Bell className="mt-0.5 size-4 shrink-0 text-accent-600" />
                <div>
                  <p className="text-sm font-semibold text-primary">{r.title}</p>
                  <p className="mt-0.5 text-sm text-muted">{r.message}</p>
                  <p className="mt-1 text-xs text-muted">{formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button type="button" onClick={() => toggle(r)} className="text-xs font-semibold text-primary hover:underline">
                  {r.is_read ? "Mark unread" : "Mark read"}
                </button>
                <button type="button" onClick={() => remove(r.id)} className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete notification">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. MEDIA LIBRARY
// ============================================================================
export type MediaFileRow = {
  name: string;
  path: string;
  url: string;
  size: number;
  mimeType: string;
  createdAt: string;
};

export function MediaLibraryManager({ initialFiles }: { initialFiles: MediaFileRow[] }) {
  const router = useRouter();
  const [files, setFiles] = useState(initialFiles);
  const [query, setQuery] = useState("");
  const [uploadedUrl, setUploadedUrl] = useState("");

  const filtered = files.filter((f) => f.name.toLowerCase().includes(query.toLowerCase()) || f.path.toLowerCase().includes(query.toLowerCase()));

  const remove = async (f: MediaFileRow) => {
    if (!window.confirm(`Delete "${f.name}" from Supabase Storage?`)) return;
    const res = await deletePublicMediaAction(f.path);
    if (!res.ok) return toast.error(res.error);
    setFiles((p) => p.filter((x) => x.path !== f.path));
    toast.success("File deleted");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl">Media Library</h1>
        <p className="mt-1 text-sm text-muted">Browse, upload, copy URLs, and manage files in Supabase Storage (`public-media`).</p>
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)]">
        <FileUploadField label="Upload New File" value={uploadedUrl} onChange={(u) => { setUploadedUrl(u); if (u) router.refresh(); }} folder="library" accept="image/*,application/pdf,video/mp4,video/webm" />
      </div>

      <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search uploaded files…" className="max-w-md min-h-11 text-sm" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.length === 0 ? (
          <p className="col-span-full py-10 text-center text-sm text-muted">No files found in storage.</p>
        ) : (
          filtered.map((f) => (
            <div key={f.path} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
              <div className="aspect-video bg-bg">
                {f.mimeType.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.url} alt={f.name} className="size-full object-cover" />
                ) : (
                  <div className="grid size-full place-items-center text-xs font-bold uppercase text-muted">{f.mimeType || "FILE"}</div>
                )}
              </div>
              <div className="p-3 text-xs space-y-2">
                <p className="truncate font-semibold text-primary">{f.name}</p>
                <p className="text-muted">{Math.round(f.size / 1024)} KB</p>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard.writeText(f.url); toast.success("URL copied"); }}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    <Copy className="size-3.5" /> Copy URL
                  </button>
                  <div className="flex gap-1">
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="p-1 text-muted hover:text-primary" aria-label="Open file">
                      <ExternalLink className="size-3.5" />
                    </a>
                    <button type="button" onClick={() => remove(f)} className="p-1 text-muted hover:text-red-600" aria-label="Delete file">
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 6. TRASH & REVISION HISTORY
// ============================================================================
export type TrashRow = { id: string; entity: string; title: string; deleted_at: string };
export type RevisionRow = { id: string; entity: string; title: string; created_at: string };

export function TrashManager({ trash, revisions }: { trash: TrashRow[]; revisions: RevisionRow[] }) {
  const [items, setItems] = useState(trash);

  const remove = async (id: string) => {
    const res = await deleteTrashItemAction(id);
    if (!res.ok) return toast.error(res.error);
    setItems((p) => p.filter((x) => x.id !== id));
    toast.success("Removed from trash");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl">Trash &amp; Revision History</h1>
        <p className="mt-1 text-sm text-muted">Review deleted items and content revision snapshots.</p>
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg">Recycle Bin ({items.length})</h2>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Trash is empty.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {items.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-semibold text-primary">{t.title}</span>
                  <span className="ml-2 text-xs text-muted">• {t.entity} • {format(new Date(t.deleted_at), "d MMM yyyy")}</span>
                </div>
                <button type="button" onClick={() => remove(t.id)} className="text-xs font-semibold text-red-600 hover:underline">
                  Delete Permanently
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg">Recent Content Revisions ({revisions.length})</h2>
        {revisions.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No revisions recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line text-sm">
            {revisions.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2.5">
                <span className="font-medium text-primary">{r.title} <span className="text-xs text-muted">({r.entity})</span></span>
                <span className="text-xs text-muted">{formatDistanceToNow(new Date(r.created_at), { addSuffix: true })}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 7. SECURITY, MAINTENANCE, ERROR PAGES, ACCESSIBILITY, EMAIL TEMPLATES & BACKUP
// ============================================================================
export type EmailTemplateRow = {
  id: string;
  template_key: string;
  name: string;
  subject: string;
  body: string;
  is_active: boolean;
};

export function SecuritySystemManager({
  maintenanceMode, maintenanceMessage, error404Title, error404Message,
  highContrastFocus, enforceAltText, templates, isSuperAdmin,
}: {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  error404Title: string;
  error404Message: string;
  highContrastFocus: boolean;
  enforceAltText: boolean;
  templates: EmailTemplateRow[];
  isSuperAdmin: boolean;
}) {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [maint, setMaint] = useState(maintenanceMode);
  const [maintMsg, setMaintMsg] = useState(maintenanceMessage);
  const [title404, setTitle404] = useState(error404Title);
  const [msg404, setMsg404] = useState(error404Message);
  const [hc, setHc] = useState(highContrastFocus);
  const [altReq, setAltReq] = useState(enforceAltText);

  const [tplKey, setTplKey] = useState("admission_received");
  const [tplName, setTplName] = useState("Admission Received");
  const [tplSubj, setTplSubj] = useState("We received your admission application");
  const [tplBody, setTplBody] = useState("Dear Guardian,\n\nThank you for applying...");

  const updatePw = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await changePasswordAction(pw);
    if (!res.ok) return toast.error(res.error);
    toast.success("Password updated");
    setPw("");
  };

  const saveSys = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await updateSystemConfigAction({
      maintenance_mode: maint,
      maintenance_message: maintMsg,
      error_pages: { title_404: title404, message_404: msg404 },
      accessibility_config: { high_contrast_focus: hc, enforce_alt_text: altReq },
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("System settings saved");
    router.refresh();
  };

  const saveTpl = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await upsertEmailTemplateAction({ template_key: tplKey, name: tplName, subject: tplSubj, body: tplBody, is_active: true });
    if (!res.ok) return toast.error(res.error);
    toast.success("Email template saved");
    router.refresh();
  };

  const downloadBackup = async () => {
    const res = await exportBackupAction();
    if (!res.ok) return toast.error(res.error);
    const blob = new Blob([res.data.json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `school-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup downloaded");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl">Security, System &amp; Backups</h1>
        <p className="mt-1 text-sm text-muted">Password management, maintenance mode, custom 404 page, accessibility, email templates, and backups.</p>
      </div>

      <form onSubmit={updatePw} className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1.5">
          <label className="flex items-center gap-2 text-sm font-semibold text-primary"><KeyRound className="size-4" /> Change Your Password</label>
          <Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="New password (min 8 characters)" className="min-h-11 text-sm" />
        </div>
        <Button type="submit" variant="outline" size="sm">Update Password</Button>
      </form>

      {isSuperAdmin && (
        <>
          <form onSubmit={saveSys} className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <h2 className="flex items-center gap-2 text-lg"><ShieldAlert className="size-4 text-accent-600" /> Maintenance Mode, Error Pages &amp; Accessibility</h2>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
              <input type="checkbox" checked={maint} onChange={(e) => setMaint(e.target.checked)} className="size-4" />
              Enable Maintenance Mode (temporarily disable public website)
            </label>
            <Textarea value={maintMsg} onChange={(e) => setMaintMsg(e.target.value)} rows={2} placeholder="Maintenance message shown to visitors…" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input value={title404} onChange={(e) => setTitle404(e.target.value)} placeholder="Custom 404 Title" className="min-h-11 text-sm" />
              <Input value={msg404} onChange={(e) => setMsg404(e.target.value)} placeholder="Custom 404 Message" className="min-h-11 text-sm" />
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" checked={hc} onChange={(e) => setHc(e.target.checked)} /> High-contrast focus rings</label>
              <label className="flex items-center gap-2"><input type="checkbox" checked={altReq} onChange={(e) => setAltReq(e.target.checked)} /> Require image alt text</label>
            </div>
            <div className="flex justify-end"><Button type="submit" variant="gold" size="sm">Save System Config</Button></div>
          </form>

          <div className="flex items-center justify-between rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
            <div>
              <h2 className="text-lg">Backup &amp; Data Export</h2>
              <p className="text-sm text-muted">Download a complete JSON snapshot of all website content and settings.</p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={downloadBackup}>
              <Download className="size-4" /> Export JSON Backup
            </Button>
          </div>
        </>
      )}

      <form onSubmit={saveTpl} className="space-y-4 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg">Email Templates ({templates.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input value={tplKey} onChange={(e) => setTplKey(e.target.value)} placeholder="Template key (e.g. admission_received)" className="min-h-11 text-sm" />
          <Input value={tplName} onChange={(e) => setTplName(e.target.value)} placeholder="Template name" className="min-h-11 text-sm" />
        </div>
        <Input value={tplSubj} onChange={(e) => setTplSubj(e.target.value)} placeholder="Email subject" className="min-h-11 text-sm" />
        <Textarea value={tplBody} onChange={(e) => setTplBody(e.target.value)} rows={4} />
        <div className="flex justify-end"><Button type="submit" variant="gold" size="sm">Save Template</Button></div>
      </form>
    </div>
  );
}
