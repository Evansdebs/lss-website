/**
 * SAMPLE: Central school configuration. Replace with official details
 * (later loaded from the `website_settings` table).
 */
export const siteConfig = {
  name: "The Living Spring School",
  shortName: "Living Spring",
  tagline: "Inspiring minds, shaping futures", // SAMPLE
  description:
    "The Living Spring School in Tabora, Accra — a nurturing learning community dedicated to academic excellence, strong character, and holistic growth.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  isSample: false,
  contact: {
    address: "Tabora, Accra, Ghana",
    phone: "+233 24 568 8984",
    email: "thelivingspringschool2@gmail.com",
    whatsapp: "+233245688984",
    hours: "Mon–Fri, 7:30am – 4:00pm",
  },
  socials: { facebook: "#", instagram: "#", x: "#", youtube: "#" },
} as const;
