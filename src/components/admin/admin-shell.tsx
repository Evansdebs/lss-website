"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  BarChart3, Bell, BookOpen, CalendarDays, CalendarRange, Download, FileCheck2, FileEdit, FolderOpen,
  Globe, HelpCircle, Home, Images, Info, LayoutDashboard, Lock, LogOut,
  Mail, Megaphone, Menu, MessageSquareQuote, Newspaper, Search, Settings, Shield, Trash2, X,
} from "lucide-react";
import { globalSearchAction } from "@/server/actions/admin-suite";
import type { AdminSession } from "@/lib/auth/session";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { toast } from "sonner";

const NAV = [
  { label: "Dashboard Overview", href: "/admin", icon: LayoutDashboard, roles: ["super_admin", "admin", "editor"] },
  { label: "Analytics & Reports", href: "/admin/analytics", icon: BarChart3, roles: ["super_admin", "admin"] },
  { label: "Notifications", href: "/admin/notifications", icon: Bell, roles: ["super_admin", "admin", "editor"] },
  { label: "Manage Admissions", href: "/admin/admissions", icon: FileCheck2, roles: ["super_admin", "admin"] },
  { label: "Contact Enquiries", href: "/admin/enquiries", icon: Mail, roles: ["super_admin", "admin"] },
  { label: "Homepage Manager", href: "/admin/homepage", icon: Home, roles: ["super_admin", "admin", "editor"] },
  { label: "Pages & Site Copy", href: "/admin/pages", icon: FileEdit, roles: ["super_admin", "admin", "editor"] },
  { label: "Manage News", href: "/admin/news", icon: Newspaper, roles: ["super_admin", "admin", "editor"] },
  { label: "Manage Announcements", href: "/admin/announcements", icon: Megaphone, roles: ["super_admin", "admin", "editor"] },
  { label: "Manage Events", href: "/admin/events", icon: CalendarDays, roles: ["super_admin", "admin", "editor"] },
  { label: "Academic Calendar", href: "/admin/calendar", icon: CalendarRange, roles: ["super_admin", "admin", "editor"] },
  { label: "Manage Gallery", href: "/admin/gallery", icon: Images, roles: ["super_admin", "admin", "editor"] },
  { label: "Media Library", href: "/admin/media", icon: FolderOpen, roles: ["super_admin", "admin", "editor"] },
  { label: "FAQs", href: "/admin/faqs", icon: HelpCircle, roles: ["super_admin", "admin", "editor"] },
  { label: "Testimonials", href: "/admin/testimonials", icon: MessageSquareQuote, roles: ["super_admin", "admin", "editor"] },
  { label: "School Information", href: "/admin/school-info", icon: Info, roles: ["super_admin", "admin"] },
  { label: "Academic Programmes", href: "/admin/programmes", icon: BookOpen, roles: ["super_admin", "admin"] },
  { label: "Manage Downloads", href: "/admin/downloads", icon: Download, roles: ["super_admin", "admin", "editor"] },
  { label: "SEO Management", href: "/admin/seo", icon: Globe, roles: ["super_admin", "admin"] },
  { label: "Trash & Revisions", href: "/admin/trash", icon: Trash2, roles: ["super_admin", "admin"] },
  { label: "Security & Backups", href: "/admin/security", icon: Lock, roles: ["super_admin", "admin", "editor"] },
  { label: "User Management", href: "/admin/users", icon: Shield, roles: ["super_admin"] },
  { label: "Website Settings", href: "/admin/settings", icon: Settings, roles: ["super_admin"] },
] as const;

export function AdminShell({ session, children }: { session: AdminSession; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ title: string; subtitle: string; href: string }[]>([]);

  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    if (q.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const res = await globalSearchAction(q);
    if (res.ok) setSearchResults(res.data);
  };

  const visibleNav = NAV.filter((n) => (n.roles as readonly string[]).includes(session.role));

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    toast.success("Signed out");
    router.push("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-primary text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" className="font-[family-name:var(--font-heading)] text-base font-extrabold tracking-tight text-white">
          School <span className="text-accent">Admin</span>
        </Link>
        <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden" aria-label="Close sidebar">
          <X className="size-5" />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                active ? "bg-accent text-primary font-semibold" : "text-white/75 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <p className="truncate text-sm font-semibold text-white">{session.fullName}</p>
        <p className="truncate text-xs text-white/60">{session.email}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Badge tone="gold">{session.role.replace("_", " ")}</Badge>
          <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-1 text-xs font-semibold text-white/75 hover:text-accent">
            <LogOut className="size-3.5" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh bg-bg">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 max-w-[85vw] shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-primary-900/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="grid size-10 place-items-center rounded-xl border border-line text-primary lg:hidden" aria-label="Open admin menu">
              <Menu className="size-5" />
            </button>
            <span className="font-[family-name:var(--font-heading)] text-sm font-bold text-primary">
              Administration Dashboard
            </span>
            {session.isDemo && <Badge tone="gold">Local Preview Mode</Badge>}
          </div>
          <div className="relative hidden max-w-xs flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Global search…"
              className="h-9 w-full rounded-full border border-line bg-bg pl-9 pr-3 text-xs text-ink focus:border-primary focus:outline-none"
            />
            {searchResults.length > 0 && (
              <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-line bg-white p-2 shadow-xl">
                {searchResults.map((r, i) => (
                  <Link
                    key={`${r.href}-${i}`}
                    href={r.href}
                    onClick={() => { setSearchQuery(""); setSearchResults([]); }}
                    className="block rounded-lg px-3 py-2 text-xs hover:bg-bg"
                  >
                    <span className="block font-semibold text-primary">{r.title}</span>
                    <span className="text-muted">{r.subtitle}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <Link href="/" className="text-xs font-semibold text-muted hover:text-primary">
            View Public Website →
          </Link>
        </header>

        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
