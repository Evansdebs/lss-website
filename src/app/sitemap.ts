import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { aboutPages } from "@/data/about";
import { academicPages } from "@/data/academics";
import { admissionsPages } from "@/data/admissions";
import { studentLifePages } from "@/data/student-life";
import { getPublishedEvents, getPublishedNews } from "@/lib/data/public";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [newsArticles, schoolEvents] = await Promise.all([getPublishedNews(), getPublishedEvents()]);
  const base = siteConfig.url.replace(/\/$/, "");
  const paths = [
    "",
    "/about",
    ...Object.keys(aboutPages).filter(Boolean).map((s) => `/about/${s}`),
    "/academics",
    ...Object.keys(academicPages).filter(Boolean).map((s) => `/academics/${s}`),
    "/admissions",
    ...Object.keys(admissionsPages).filter(Boolean).map((s) => `/admissions/${s}`),
    "/admissions/apply",
    "/admissions/faq",
    "/student-life",
    ...Object.keys(studentLifePages).filter(Boolean).map((s) => `/student-life/${s}`),
    "/news",
    ...newsArticles.map((a) => `/news/${a.slug}`),
    "/events",
    ...schoolEvents.map((e) => `/events/${e.slug}`),
    "/gallery",
    "/contact",
    "/privacy",
    "/terms",
  ];

  return paths.map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: p === "" || p === "/news" || p === "/events" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p.split("/").length === 2 ? 0.8 : 0.6,
  }));
}
