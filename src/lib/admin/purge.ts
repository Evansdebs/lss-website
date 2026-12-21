export const PURGEABLE_TABLES = {
  news: "News articles",
  news_categories: "News categories",
  announcements: "Announcements",
  events: "Events",
  gallery_items: "Gallery items",
  staff: "Staff profiles",
  academic_programmes: "Academic programmes",
  downloads: "Downloads",
  contact_messages: "Contact enquiries",
  admissions: "Admission applications (incl. documents & history)",
  activity_log: "Activity / audit log",
} as const;

export type PurgeableTable = keyof typeof PURGEABLE_TABLES;
