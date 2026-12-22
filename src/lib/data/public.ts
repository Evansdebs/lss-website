import type { Metadata } from "next";
import { parseImageStyle } from "@/lib/image-style";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { siteConfig } from "@/lib/site-config";

export type SchoolStat = {
  label: string;
  value: number;
  suffix?: string;
};

export type SchoolSocials = {
  facebook?: string;
  instagram?: string;
  x?: string;
  youtube?: string;
};

export type SchoolInfo = {
  mission?: string;
  vision?: string;
  history?: string;
  core_values?: string[];
  headteacher_name?: string;
  headteacher_title?: string;
  headteacher_message?: string;
  headteacher_photo?: string;
};

export type WebsiteSettings = {
  id: number;
  school_name: string;
  tagline: string;
  logo_url: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  office_hours: string;
  map_embed_url: string;
  socials: SchoolSocials;
  stats: SchoolStat[];
  school_info: SchoolInfo;
  homepage_config: Record<string, unknown>;
  maintenance_mode: boolean;
  maintenance_message: string;
  error_pages: { title_404?: string; message_404?: string };
};

export type PublicAnnouncement = {
  id: string;
  message: string;
  href?: string;
  priority: number;
};

export type NewsCategory = {
  id: number;
  name: string;
  slug: string;
};

export type PublicNewsArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  cover_image: string | null;
  category_name: string;
  category_slug: string;
  is_featured: boolean;
  published_at: string;
};

export type PublicEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  location: string;
  starts_at: string;
  ends_at: string | null;
  cover_image: string | null;
};

export type PublicGalleryItem = {
  id: string;
  media_type: "image" | "video";
  title: string;
  caption: string | null;
  alt_text: string;
  category: string;
  storage_path: string;
  sort_order: number;
};

export type PublicStaffMember = {
  id: string;
  full_name: string;
  position: string;
  department: string | null;
  bio: string | null;
  photo_url: string | null;
  sort_order: number;
};

export type PublicProgramme = {
  id: string;
  slug: string;
  level_name: string;
  age_range: string | null;
  overview: string;
  subjects: string[];
  objectives: string[];
  sort_order: number;
};

export type PublicDownload = {
  id: string;
  title: string;
  category: string;
  file_path: string;
  created_at: string;
};

export type PublicFaq = {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
};

export type PublicTestimonial = {
  id: string;
  author_name: string;
  author_role: string;
  quote: string;
  photo_url: string | null;
  is_featured: boolean;
  sort_order: number;
};

export type PublicCalendarItem = {
  id: string;
  title: string;
  category: "term" | "exam" | "pta" | "holiday" | "activity";
  starts_at: string;
  ends_at: string | null;
  description: string | null;
};

export type PublicSeoPage = {
  route_path: string;
  title: string;
  meta_description: string | null;
  og_image: string | null;
  no_index: boolean;
};

const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 1,
  school_name: siteConfig.name,
  tagline: siteConfig.tagline,
  logo_url: "",
  address: siteConfig.contact.address,
  phone: siteConfig.contact.phone,
  email: siteConfig.contact.email,
  whatsapp: siteConfig.contact.whatsapp,
  office_hours: siteConfig.contact.hours,
  map_embed_url:
    "https://www.openstreetmap.org/export/embed.html?bbox=-0.278%2C5.605%2C-0.238%2C5.633&layer=mapnik&marker=5.619%2C-0.258",
  socials: {},
  stats: [],
  school_info: {},
  homepage_config: {},
  maintenance_mode: false,
  maintenance_message: "",
  error_pages: {},
};

export function resolveMediaUrl(pathOrUrl: string | null | undefined): string {
  if (!pathOrUrl) return "";
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://") || pathOrUrl.startsWith("/")) {
    return pathOrUrl;
  }
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return pathOrUrl;
  return `${baseUrl}/storage/v1/object/public/public-media/${pathOrUrl}`;
}

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase
    .from("website_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) return DEFAULT_SETTINGS;

  return {
    id: data.id,
    school_name: data.school_name || DEFAULT_SETTINGS.school_name,
    tagline: data.tagline || DEFAULT_SETTINGS.tagline,
    logo_url: data.logo_url ? resolveMediaUrl(data.logo_url) : "",
    address: data.address || DEFAULT_SETTINGS.address,
    phone: data.phone || DEFAULT_SETTINGS.phone,
    email: data.email || DEFAULT_SETTINGS.email,
    whatsapp: data.whatsapp || DEFAULT_SETTINGS.whatsapp,
    office_hours: data.office_hours || DEFAULT_SETTINGS.office_hours,
    map_embed_url: data.map_embed_url || DEFAULT_SETTINGS.map_embed_url,
    socials: (data.socials as SchoolSocials) ?? {},
    stats: Array.isArray(data.stats) ? (data.stats as SchoolStat[]) : [],
    school_info: (data.school_info as SchoolInfo) ?? {},
    homepage_config: (data.homepage_config as Record<string, unknown>) ?? {},
    maintenance_mode: Boolean(data.maintenance_mode),
    maintenance_message: data.maintenance_message || "",
    error_pages: (data.error_pages as { title_404?: string; message_404?: string }) ?? {},
  };
}

export async function getActiveAnnouncements(): Promise<PublicAnnouncement[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("announcements")
    .select("id, message, link_url, priority, starts_at, ends_at")
    .eq("is_active", true)
    .order("priority", { ascending: false })
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data
    .filter((row) => {
      if (row.starts_at && row.starts_at > now) return false;
      if (row.ends_at && row.ends_at < now) return false;
      return true;
    })
    .map((row) => ({
      id: row.id,
      message: row.message,
      href: row.link_url || undefined,
      priority: row.priority ?? 0,
    }));
}

export async function getNewsCategories(): Promise<NewsCategory[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("news_categories")
    .select("id, name, slug")
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function getPublishedNews(limit?: number): Promise<PublicNewsArticle[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let q = supabase
    .from("news")
    .select("id, slug, title, excerpt, body, cover_image, is_featured, published_at, created_at, news_categories(name, slug)")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error || !data) return [];

  return data.map((row) => {
    const cat = Array.isArray(row.news_categories) ? row.news_categories[0] : row.news_categories;
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      body: row.body,
      cover_image: row.cover_image ? resolveMediaUrl(row.cover_image) : null,
      category_name: cat?.name ?? "General",
      category_slug: cat?.slug ?? "general",
      is_featured: Boolean(row.is_featured),
      published_at: row.published_at ?? row.created_at,
    };
  });
}

export async function getNewsBySlug(slug: string): Promise<PublicNewsArticle | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("news")
    .select("id, slug, title, excerpt, body, cover_image, is_featured, published_at, created_at, news_categories(name, slug)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;

  const cat = Array.isArray(data.news_categories) ? data.news_categories[0] : data.news_categories;
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    body: data.body,
    cover_image: data.cover_image ? resolveMediaUrl(data.cover_image) : null,
    category_name: cat?.name ?? "General",
    category_slug: cat?.slug ?? "general",
    is_featured: Boolean(data.is_featured),
    published_at: data.published_at ?? data.created_at,
  };
}

export async function getPublishedEvents(limit?: number): Promise<PublicEvent[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let q = supabase
    .from("events")
    .select("id, slug, title, summary, description, location, starts_at, ends_at, cover_image")
    .eq("status", "published")
    .order("starts_at", { ascending: true });

  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error || !data) return [];

  return data.map((row) => ({
    ...row,
    cover_image: row.cover_image ? resolveMediaUrl(row.cover_image) : null,
  }));
}

export async function getEventBySlug(slug: string): Promise<PublicEvent | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("events")
    .select("id, slug, title, summary, description, location, starts_at, ends_at, cover_image")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error || !data) return null;

  return {
    ...data,
    cover_image: data.cover_image ? resolveMediaUrl(data.cover_image) : null,
  };
}

export async function getPublishedGallery(limit?: number): Promise<PublicGalleryItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let q = supabase
    .from("gallery_items")
    .select("id, media_type, title, caption, alt_text, category, storage_path, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (limit) q = q.limit(limit);

  const { data, error } = await q;
  if (error || !data) return [];

  return data.map((row) => ({
    ...row,
    media_type: row.media_type as "image" | "video",
    storage_path: resolveMediaUrl(row.storage_path),
  }));
}

export async function getPublishedStaff(): Promise<PublicStaffMember[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("staff")
    .select("id, full_name, position, department, bio, photo_url, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("full_name", { ascending: true });

  if (error || !data) return [];

  return data.map((row) => ({
    ...row,
    photo_url: row.photo_url ? resolveMediaUrl(row.photo_url) : null,
  }));
}

export async function getPublishedProgrammes(): Promise<PublicProgramme[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("academic_programmes")
    .select("id, slug, level_name, age_range, overview, subjects, objectives, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("level_name", { ascending: true });

  if (error || !data) return [];

  return data.map((row) => ({
    ...row,
    subjects: Array.isArray(row.subjects) ? (row.subjects as string[]) : [],
    objectives: Array.isArray(row.objectives) ? (row.objectives as string[]) : [],
  }));
}

export async function getProgrammeBySlug(slug: string): Promise<PublicProgramme | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("academic_programmes")
    .select("id, slug, level_name, age_range, overview, subjects, objectives, sort_order")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) return null;

  return {
    ...data,
    subjects: Array.isArray(data.subjects) ? (data.subjects as string[]) : [],
    objectives: Array.isArray(data.objectives) ? (data.objectives as string[]) : [],
  };
}

export async function getPublicDownloads(): Promise<PublicDownload[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("downloads")
    .select("id, title, category, file_path, created_at")
    .eq("is_public", true)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    ...row,
    file_path: resolveMediaUrl(row.file_path),
  }));
}

export async function getPublishedFaqs(): Promise<PublicFaq[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer, category, sort_order")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function getPublishedTestimonials(): Promise<PublicTestimonial[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author_name, author_role, quote, photo_url, is_featured, sort_order")
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data.map((row) => ({
    ...row,
    photo_url: row.photo_url ? resolveMediaUrl(row.photo_url) : null,
  }));
}

export async function getPublishedCalendarItems(): Promise<PublicCalendarItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("academic_calendar_items")
    .select("id, title, category, starts_at, ends_at, description")
    .eq("is_published", true)
    .order("starts_at", { ascending: true });

  if (error || !data) return [];
  return data as PublicCalendarItem[];
}

export async function getPageSeo(routePath: string): Promise<PublicSeoPage | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const normalized = routePath.startsWith("/") ? routePath : `/${routePath}`;
  const { data, error } = await supabase
    .from("seo_pages")
    .select("route_path, title, meta_description, og_image, no_index")
    .eq("route_path", normalized)
    .maybeSingle();

  if (error || !data) return null;
  return {
    ...data,
    og_image: data.og_image ? resolveMediaUrl(data.og_image) : null,
  };
}

export async function buildPageMetadata(
  routePath: string,
  fallbackTitle: string,
  fallbackDescription?: string,
  fallbackImage?: string,
): Promise<Metadata> {
  const seo = await getPageSeo(routePath);
  const title = seo?.title || fallbackTitle;
  const description = seo?.meta_description || fallbackDescription;
  const ogImg = parseImageStyle(seo?.og_image || fallbackImage).src;

  return {
    title,
    description,
    robots: seo?.no_index ? { index: false, follow: false } : undefined,
    openGraph: ogImg ? { title, description, images: [{ url: ogImg }] } : { title, description },
  };
}
