import type { Block } from "@/components/shared/blocks";
import { aboutPages, type ContentPage } from "@/data/about";
import { academicPages } from "@/data/academics";
import { admissionsPages, classOptions } from "@/data/admissions";
import { IMAGES, facilities, features, studentLife } from "@/data/home";
import { studentLifePages } from "@/data/student-life";

export type HomepageFeatureItem = {
  icon: "GraduationCap" | "Users" | "Building2" | "Sprout" | "ShieldCheck" | "Trophy";
  title: string;
  text: string;
};

export type HomepageFacilityItem = {
  title: string;
  text: string;
  image: string;
};

export type HomepageStudentLifeItem = {
  title: string;
  href: string;
  image: string;
};

export type FullHomepageConfig = {
  // Hero
  hero_eyebrow: string;
  hero_title: string;
  hero_accent_word: string;
  hero_subtitle: string;
  hero_image: string;
  cta_primary_label: string;
  cta_primary_href: string;
  cta_secondary_label: string;
  cta_secondary_href: string;

  // Welcome
  welcome_eyebrow: string;
  welcome_heading: string;
  welcome_image: string;
  welcome_cta_label: string;
  welcome_cta_href: string;

  // Why Choose Us
  why_eyebrow: string;
  why_title: string;
  why_description: string;
  why_items: HomepageFeatureItem[];

  // Academic Programmes
  programmes_eyebrow: string;
  programmes_title: string;
  programmes_cta_label: string;

  // Facilities
  facilities_eyebrow: string;
  facilities_title: string;
  facilities_cta_label: string;
  facilities_cta_href: string;
  facilities_items: HomepageFacilityItem[];

  // Student Life
  student_life_eyebrow: string;
  student_life_title: string;
  student_life_description: string;
  student_life_cta_label: string;
  student_life_cta_href: string;
  student_life_items: HomepageStudentLifeItem[];

  // News, Events & Testimonials headings
  news_eyebrow: string;
  news_title: string;
  news_cta_label: string;
  events_eyebrow: string;
  events_title: string;
  events_cta_label: string;
  testimonials_eyebrow: string;
  testimonials_title: string;

  // Admissions CTA Banner
  cta_eyebrow: string;
  cta_heading: string;
  cta_description: string;
  cta_bullets: string[];
  cta_image: string;
  cta_btn1_label: string;
  cta_btn1_href: string;
  cta_btn2_label: string;
  cta_btn2_href: string;

  // Visibility flags
  show_welcome: boolean;
  show_why_choose_us: boolean;
  show_programmes: boolean;
  show_stats: boolean;
  show_facilities: boolean;
  show_student_life: boolean;
  show_news: boolean;
  show_events: boolean;
  show_testimonials: boolean;
  show_cta: boolean;
};

export type GlobalCopyConfig = {
  header_cta_label: string;
  header_cta_href: string;
  footer_copyright_suffix: string;
  contact_office_heading: string;
  contact_whatsapp_label: string;
  contact_form_heading: string;
  contact_form_subtitle: string;
  faq_section_eyebrow: string;
  faq_section_title: string;
  faq_cta_heading: string;
  faq_cta_text: string;
  faq_cta_btn1_label: string;
  faq_cta_btn1_href: string;
  faq_cta_btn2_label: string;
  faq_cta_btn2_href: string;
  welcome_popup_enabled: boolean;
  welcome_popup_title: string;
  welcome_popup_message: string;
  welcome_popup_button: string;
  apply_classes: string[];
};

export const DEFAULT_HOMEPAGE_CONFIG: FullHomepageConfig = {
  hero_eyebrow: "",
  hero_title: "Inspiring minds, shaping confident futures.",
  hero_accent_word: "confident",
  hero_subtitle:
    "A caring community where academic excellence, strong character and creativity grow together — from the early years to junior high.",
  hero_image: IMAGES.hero,
  cta_primary_label: "Apply for Admission",
  cta_primary_href: "/admissions/apply",
  cta_secondary_label: "Discover Our School",
  cta_secondary_href: "/about",

  welcome_eyebrow: "",
  welcome_heading: "A place where every child is known, valued and inspired",
  welcome_image: IMAGES.learning,
  welcome_cta_label: "Read More",
  welcome_cta_href: "/about",

  why_eyebrow: "Why Choose Us",
  why_title: "An education that prepares children for life",
  why_description: "Six reasons families choose us to partner in their children's growth.",
  why_items: features.map((f) => ({ icon: f.icon, title: f.title, text: f.text })),

  programmes_eyebrow: "Academic Programmes",
  programmes_title: "A seamless journey from first steps to graduation",
  programmes_cta_label: "All programmes",

  facilities_eyebrow: "Our Facilities",
  facilities_title: "Spaces designed for learning, discovery and play",
  facilities_cta_label: "Explore facilities",
  facilities_cta_href: "/student-life/facilities",
  facilities_items: facilities.map((f) => ({ title: f.title, text: f.text, image: f.image })),

  student_life_eyebrow: "Student Life",
  student_life_title: "Learning that goes far beyond the classroom",
  student_life_description:
    "From the sports field to the stage, students discover passions, build friendships and develop as leaders.",
  student_life_cta_label: "Explore student life",
  student_life_cta_href: "/student-life",
  student_life_items: studentLife.map((s) => ({ title: s.title, href: s.href, image: s.image })),

  news_eyebrow: "Latest News",
  news_title: "Stories from our school community",
  news_cta_label: "View all news",
  events_eyebrow: "Upcoming Events",
  events_title: "Dates for your calendar",
  events_cta_label: "All events",
  testimonials_eyebrow: "Community Voices",
  testimonials_title: "What parents and alumni say",

  cta_eyebrow: "Admissions Open",
  cta_heading: "Begin your child's journey with us",
  cta_description:
    "Applications are welcome for all levels. Apply online in a few simple steps, or speak with our admissions office to arrange a visit.",
  cta_bullets: [
    "Simple online application",
    "Campus tours available",
    "Supportive admissions team",
    "Clear fee information",
  ],
  cta_image: IMAGES.group,
  cta_btn1_label: "Apply Now",
  cta_btn1_href: "/admissions/apply",
  cta_btn2_label: "Contact Admissions",
  cta_btn2_href: "/contact",

  show_welcome: true,
  show_why_choose_us: true,
  show_programmes: true,
  show_stats: true,
  show_facilities: true,
  show_student_life: true,
  show_news: true,
  show_events: true,
  show_testimonials: true,
  show_cta: true,
};

export const DEFAULT_GLOBAL_COPY: GlobalCopyConfig = {
  header_cta_label: "Apply Now",
  header_cta_href: "/admissions/apply",
  footer_copyright_suffix: "All rights reserved.",
  contact_office_heading: "School Office",
  contact_whatsapp_label: "Chat on WhatsApp",
  contact_form_heading: "Send us a message",
  contact_form_subtitle:
    "Have a question about admissions, academics, or visiting our campus? Write to us below.",
  faq_section_eyebrow: "Questions & Answers",
  faq_section_title: "Everything parents ask",
  faq_cta_heading: "Still have questions?",
  faq_cta_text: "Our admissions team is happy to help.",
  faq_cta_btn1_label: "Contact Us",
  faq_cta_btn1_href: "/contact",
  faq_cta_btn2_label: "Apply Online",
  faq_cta_btn2_href: "/admissions/apply",
  welcome_popup_enabled: true,
  welcome_popup_title: "Welcome to Our School Website",
  welcome_popup_message:
    "You can easily access Admissions, Academics, News, Events, Gallery, and other features anytime by clicking the Menu Bar at the top of the page.",
  welcome_popup_button: "OK",
  apply_classes: [...classOptions],
};

export type SitePageDefinition = {
  route: string;
  group: string;
  label: string;
  heroOnly?: boolean;
  defaultContent: ContentPage;
};

function buildPageCatalog(): SitePageDefinition[] {
  const list: SitePageDefinition[] = [];

  // About pages
  for (const [slug, page] of Object.entries(aboutPages)) {
    const route = slug ? `/about/${slug}` : "/about";
    list.push({
      route,
      group: "About Us",
      label: slug ? `About → ${page.title}` : "About Us (Main)",
      defaultContent: page,
    });
  }

  // Academics pages
  for (const [slug, page] of Object.entries(academicPages)) {
    const route = slug ? `/academics/${slug}` : "/academics";
    list.push({
      route,
      group: "Academics",
      label: slug ? `Academics → ${page.title}` : "Academics (Main)",
      defaultContent: page,
    });
  }

  // Admissions pages
  for (const [slug, page] of Object.entries(admissionsPages)) {
    const route = slug ? `/admissions/${slug}` : "/admissions";
    list.push({
      route,
      group: "Admissions",
      label: slug ? `Admissions → ${page.title}` : "Admissions (Main)",
      defaultContent: page,
    });
  }
  list.push({
    route: "/admissions/apply",
    group: "Admissions",
    label: "Admissions → Online Application",
    heroOnly: true,
    defaultContent: {
      title: "Online Application",
      eyebrow: "Apply Now",
      description:
        "Complete the four-step form below to apply. You will receive an application reference number immediately upon submission.",
      image: IMAGES.ict,
      blocks: [],
    },
  });
  list.push({
    route: "/admissions/faq",
    group: "Admissions",
    label: "Admissions → Frequently Asked Questions",
    heroOnly: true,
    defaultContent: {
      title: "Frequently Asked Questions",
      eyebrow: "Admissions Help",
      description: "Answers to the most common questions from prospective parents and guardians.",
      image: IMAGES.friends,
      blocks: [],
    },
  });

  // Student Life pages
  for (const [slug, page] of Object.entries(studentLifePages)) {
    const route = slug ? `/student-life/${slug}` : "/student-life";
    list.push({
      route,
      group: "Student Life",
      label: slug ? `Student Life → ${page.title}` : "Student Life (Main)",
      defaultContent: page,
    });
  }

  // News, Events, Gallery, Contact
  list.push(
    {
      route: "/news",
      group: "Directory & Contact",
      label: "News & Announcements Page",
      heroOnly: true,
      defaultContent: {
        title: "News & Announcements",
        eyebrow: "School News",
        description:
          "Stay up to date with the latest stories, achievements, and notices from across our campus.",
        image: IMAGES.science,
        blocks: [],
      },
    },
    {
      route: "/events",
      group: "Directory & Contact",
      label: "School Events Page",
      heroOnly: true,
      defaultContent: {
        title: "School Events",
        eyebrow: "Calendar",
        description:
          "Upcoming celebrations, open days, parent conferences, and key dates for your calendar.",
        image: IMAGES.group,
        blocks: [],
      },
    },
    {
      route: "/gallery",
      group: "Directory & Contact",
      label: "Photo & Video Gallery Page",
      heroOnly: true,
      defaultContent: {
        title: "Photo & Video Gallery",
        eyebrow: "Campus Moments",
        description:
          "A glimpse into daily life, learning, sports, and celebrations across our campus.",
        image: IMAGES.hero,
        blocks: [],
      },
    },
    {
      route: "/contact",
      group: "Directory & Contact",
      label: "Contact Us Page",
      heroOnly: true,
      defaultContent: {
        title: "Contact Us",
        eyebrow: "Get in Touch",
        description:
          "We are here to answer your questions, arrange campus visits, and support your family.",
        image: IMAGES.hero,
        blocks: [],
      },
    },
  );

  // Legal pages
  list.push(
    {
      route: "/privacy",
      group: "Legal Pages",
      label: "Privacy Policy",
      defaultContent: {
        title: "Privacy Policy",
        eyebrow: "Data Protection",
        description: "How we collect, use, and protect personal information.",
        image: IMAGES.books,
        blocks: [
          {
            type: "prose",
            heading: "Commitment to Privacy",
            body: [
              "Our school is committed to protecting the privacy of students, parents, guardians, staff, and website visitors in accordance with Ghana's Data Protection Act, 2012 (Act 843).",
            ],
          },
          {
            type: "prose",
            heading: "1. Information We Collect",
            body: [
              "We collect only the information necessary to process admission applications, respond to contact enquiries, and communicate with families.",
            ],
          },
          {
            type: "prose",
            heading: "2. Children's Data Protection",
            body: [
              "Student records and supporting documents submitted through the online admissions portal are stored in access-controlled databases and private storage. They are never exposed publicly and are accessible only to authorised school administrators.",
            ],
          },
          {
            type: "prose",
            heading: "3. Contact & Data Requests",
            body: [
              "Parents and guardians may request access to, correction of, or deletion of their submitted records by contacting our school office.",
            ],
          },
        ],
      },
    },
    {
      route: "/terms",
      group: "Legal Pages",
      label: "Terms & Conditions",
      defaultContent: {
        title: "Terms & Conditions",
        eyebrow: "Website Terms",
        description: "Terms of use for our school website.",
        image: IMAGES.books,
        blocks: [
          {
            type: "prose",
            heading: "Using Our Website",
            body: [
              "By using our school website, you agree to use its information and online forms lawfully and respectfully.",
            ],
          },
          {
            type: "prose",
            heading: "1. Admissions Applications",
            body: [
              "Submitting an online admission application does not guarantee placement. Offers of admission are subject to assessment, verification of documents, and available places.",
            ],
          },
          {
            type: "prose",
            heading: "2. Content & Accuracy",
            body: [
              "While we strive to keep term dates, fees, and announcements accurate and up to date, official notices issued directly by the school administration take precedence.",
            ],
          },
        ],
      },
    },
  );

  return list;
}

export const SITE_PAGE_CATALOG: SitePageDefinition[] = buildPageCatalog();

export function resolveHomepageConfig(raw?: Record<string, unknown> | null): FullHomepageConfig {
  const src = (raw ?? {}) as Partial<FullHomepageConfig>;
  return {
    ...DEFAULT_HOMEPAGE_CONFIG,
    ...src,
    why_items: Array.isArray(src.why_items) && src.why_items.length > 0 ? src.why_items : DEFAULT_HOMEPAGE_CONFIG.why_items,
    facilities_items:
      Array.isArray(src.facilities_items) && src.facilities_items.length > 0
        ? src.facilities_items
        : DEFAULT_HOMEPAGE_CONFIG.facilities_items,
    student_life_items:
      Array.isArray(src.student_life_items) && src.student_life_items.length > 0
        ? src.student_life_items
        : DEFAULT_HOMEPAGE_CONFIG.student_life_items,
    cta_bullets:
      Array.isArray(src.cta_bullets) && src.cta_bullets.length > 0
        ? src.cta_bullets
        : DEFAULT_HOMEPAGE_CONFIG.cta_bullets,
  };
}

export function resolveGlobalCopy(rawHomepageConfig?: Record<string, unknown> | null): GlobalCopyConfig {
  const gc = ((rawHomepageConfig ?? {}).global_copy ?? {}) as Partial<GlobalCopyConfig>;
  return {
    ...DEFAULT_GLOBAL_COPY,
    ...gc,
    apply_classes:
      Array.isArray(gc.apply_classes) && gc.apply_classes.length > 0
        ? gc.apply_classes
        : DEFAULT_GLOBAL_COPY.apply_classes,
  };
}

export function resolveSitePage(
  rawHomepageConfig: Record<string, unknown> | null | undefined,
  route: string,
): ContentPage | null {
  const def = SITE_PAGE_CATALOG.find((p) => p.route === route);
  const pagesMap = ((rawHomepageConfig ?? {}).site_pages ?? {}) as Record<string, Partial<ContentPage>>;
  const custom = pagesMap[route];

  if (!def && !custom) return null;
  const base: ContentPage = def
    ? def.defaultContent
    : { title: custom?.title || "Page", description: custom?.description || "", image: custom?.image || IMAGES.hero, blocks: [] };

  if (!custom) return base;

  return {
    title: custom.title?.trim() ? custom.title : base.title,
    eyebrow: custom.eyebrow !== undefined ? custom.eyebrow : base.eyebrow,
    description: custom.description !== undefined ? custom.description : base.description,
    image: custom.image?.trim() ? custom.image : base.image,
    blocks: Array.isArray(custom.blocks) ? (custom.blocks as Block[]) : base.blocks,
  };
}

export function resolveProgrammeImages(rawHomepageConfig?: Record<string, unknown> | null): Record<string, string> {
  const map = (rawHomepageConfig ?? {}).programme_images;
  return map && typeof map === "object" ? (map as Record<string, string>) : {};
}
