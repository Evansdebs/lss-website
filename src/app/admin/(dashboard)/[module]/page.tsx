import { notFound, redirect } from "next/navigation";
import { getAdminSession, type AdminRole } from "@/lib/auth/session";
import { ModuleCrud, type ModuleRow } from "@/components/admin/module-crud";

type ModuleConfig = {
  heading: string;
  description: string;
  itemLabel: string;
  roles: AdminRole[];
  rows: ModuleRow[];
};

const MODULES: Record<string, ModuleConfig> = {
  news: {
    heading: "Manage News",
    description: "Create, edit, publish, and archive school news articles.",
    itemLabel: "Article",
    roles: ["super_admin", "admin", "editor"],
    rows: [
      { id: "1", title: "Students showcase innovation at annual science fair", meta: "Academics • 2026-11-28", status: "Published" },
      { id: "2", title: "Inter-house sports festival brings the school together", meta: "Sports • 2026-11-14", status: "Published" },
    ],
  },
  announcements: {
    heading: "Manage Announcements",
    description: "Control the rotating announcement bar at the top of the website.",
    itemLabel: "Announcement",
    roles: ["super_admin", "admin", "editor"],
    rows: [
      { id: "1", title: "Admissions for the next academic year are now open", meta: "Links to /admissions", status: "Active" },
      { id: "2", title: "Upcoming: Speech & Prize-Giving Day", meta: "Links to /events", status: "Active" },
    ],
  },
  events: {
    heading: "Manage Events",
    description: "Schedule upcoming school events, open days, and celebrations.",
    itemLabel: "Event",
    roles: ["super_admin", "admin", "editor"],
    rows: [
      { id: "1", title: "Speech & Prize-Giving Day", meta: "2027-01-23 • School Assembly Hall", status: "Upcoming" },
      { id: "2", title: "Admissions Open Day", meta: "2027-02-06 • Main Campus", status: "Upcoming" },
    ],
  },
  gallery: {
    heading: "Manage Gallery",
    description: "Upload and organise campus photographs and video highlights.",
    itemLabel: "Media Item",
    roles: ["super_admin", "admin", "editor"],
    rows: [
      { id: "1", title: "Main campus grounds (sample)", meta: "Photo • Campus", status: "Published" },
      { id: "2", title: "Hands-on discovery in the science lab (sample)", meta: "Photo • Academics", status: "Published" },
    ],
  },
  "school-info": {
    heading: "Manage School Information",
    description: "Update history, mission, vision, core values, and official statistics.",
    itemLabel: "Section",
    roles: ["super_admin", "admin"],
    rows: [
      { id: "1", title: "Mission & Vision Statements", meta: "About Us", status: "Sample" },
      { id: "2", title: "School Statistics Counters", meta: "Homepage", status: "Sample" },
    ],
  },
  staff: {
    heading: "Manage Staff Profiles",
    description: "Publish leadership and teaching staff profiles (with staff consent).",
    itemLabel: "Staff Profile",
    roles: ["super_admin", "admin"],
    rows: [
      { id: "1", title: "Headteacher (Name to be confirmed)", meta: "Leadership", status: "Draft" },
      { id: "2", title: "Deputy Headteacher — Academics", meta: "Leadership", status: "Draft" },
    ],
  },
  programmes: {
    heading: "Manage Academic Programmes",
    description: "Manage educational levels, subjects, and learning objectives.",
    itemLabel: "Programme",
    roles: ["super_admin", "admin"],
    rows: [
      { id: "1", title: "Creche & Nursery", meta: "Ages 1–3", status: "Published" },
      { id: "2", title: "Primary School", meta: "Basic 1–6", status: "Published" },
      { id: "3", title: "Junior High School", meta: "JHS 1–3", status: "Published" },
    ],
  },
  downloads: {
    heading: "Manage Downloads",
    description: "Upload prospectuses, academic calendars, and fee schedules.",
    itemLabel: "Document",
    roles: ["super_admin", "admin", "editor"],
    rows: [
      { id: "1", title: "Academic Calendar PDF (placeholder)", meta: "Academics", status: "Draft" },
      { id: "2", title: "Admissions Prospectus (placeholder)", meta: "Admissions", status: "Draft" },
    ],
  },
  enquiries: {
    heading: "Manage Contact Enquiries",
    description: "Read and follow up on messages submitted through the Contact page.",
    itemLabel: "Enquiry",
    roles: ["super_admin", "admin"],
    rows: [
      { id: "1", title: "Sample Enquiry: Campus tour request", meta: "parent@example.com", status: "Unread" },
    ],
  },
  users: {
    heading: "User Management",
    description: "Assign Super Administrator, Administrator, and Editor roles.",
    itemLabel: "Admin User",
    roles: ["super_admin"],
    rows: [
      { id: "1", title: "Demo Super Admin", meta: "admin@example.com • super_admin", status: "Active" },
    ],
  },
  settings: {
    heading: "Website Settings",
    description: "Configure school name, contact details, WhatsApp number, and map embed.",
    itemLabel: "Setting",
    roles: ["super_admin"],
    rows: [
      { id: "1", title: "School Name & Tagline", meta: "Sample School", status: "Configured" },
      { id: "2", title: "Official Contact & WhatsApp", meta: "+233 XX XXX XXXX", status: "Sample" },
    ],
  },
};

export default async function AdminModulePage({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  const cfg = MODULES[module];
  if (!cfg) notFound();

  const session = await getAdminSession();
  if (!session || !cfg.roles.includes(session.role)) {
    redirect("/admin");
  }

  return (
    <ModuleCrud
      heading={cfg.heading}
      description={cfg.description}
      itemLabel={cfg.itemLabel}
      initialRows={cfg.rows}
    />
  );
}
