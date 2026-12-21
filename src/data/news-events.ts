import { IMAGES } from "./home";

export type NewsArticle = {
  slug: string;
  title: string;
  category: "Academics" | "Sports" | "Community" | "Admissions";
  date: string;
  image: string;
  featured?: boolean;
  excerpt: string;
  body: string[];
};

export type SchoolEvent = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  location: string;
  image: string;
  summary: string;
  description: string[];
};

/** SAMPLE news articles — managed via Supabase + Admin Dashboard in Phases 9–10. */
export const newsArticles: NewsArticle[] = [
  {
    slug: "sample-science-fair",
    title: "Students showcase innovation at annual science fair",
    category: "Academics",
    date: "2026-11-28",
    image: IMAGES.science,
    featured: true,
    excerpt: "Sample article: learners presented creative projects exploring renewable energy, health, and technology.",
    body: [
      "Sample article: our annual Science & Innovation Fair brought together learners from Primary, JHS, and SHS to present hands-on experiments and prototypes.",
      "Projects ranged from simple solar-powered fans and water filtration models to coding demonstrations built in the ICT laboratory.",
      "Parents and invited guests praised the students' curiosity, clear explanations, and teamwork. Replace this sample story with real school news from the administration dashboard.",
    ],
  },
  {
    slug: "sample-inter-house-sports",
    title: "Inter-house sports festival brings the school together",
    category: "Sports",
    date: "2026-11-14",
    image: IMAGES.sports,
    excerpt: "Sample article: a day of teamwork, school spirit, and friendly competition across all houses.",
    body: [
      "Sample article: students, staff, and families gathered on the sports field for our annual Inter-House Sports Festival.",
      "Track relays, football matches, and fun early-years races kept the atmosphere lively from morning until afternoon.",
      "Above all, the day celebrated sportsmanship, perseverance, and house camaraderie.",
    ],
  },
  {
    slug: "sample-library-reading-week",
    title: "Reading week inspires a love of books",
    category: "Community",
    date: "2026-10-30",
    image: IMAGES.library,
    excerpt: "Sample article: storytelling sessions, book swaps, and reading challenges for every class.",
    body: [
      "Sample article: throughout Reading Week, learners explored new genres through daily drop-everything-and-read sessions, storytelling circles, and class book reviews.",
      "Our library also welcomed a collection of new Ghanaian and international children's titles.",
    ],
  },
  {
    slug: "sample-admissions-open-2027",
    title: "Online admissions now open for the next academic year",
    category: "Admissions",
    date: "2026-10-12",
    image: IMAGES.classroom,
    excerpt: "Sample article: prospective families can now submit applications online and book campus tours.",
    body: [
      "Sample article: we are pleased to announce that applications for the upcoming academic year are now open across all levels.",
      "Families can complete our 4-step online application form and receive an instant reference number, or contact our admissions office to schedule a campus visit.",
    ],
  },
];

/** SAMPLE school events — managed via Supabase + Admin Dashboard in Phases 9–10. */
export const schoolEvents: SchoolEvent[] = [
  {
    slug: "sample-speech-day",
    title: "Speech & Prize-Giving Day",
    date: "2027-01-23",
    time: "9:00 AM – 1:00 PM",
    location: "School Assembly Hall",
    image: IMAGES.group,
    summary: "Sample event: celebrating student achievement across the academic year.",
    description: [
      "Sample event: join us as we honour students for academic excellence, leadership, sportsmanship, and character.",
      "The programme includes musical performances, a keynote address, and presentation of certificates.",
    ],
  },
  {
    slug: "sample-open-day",
    title: "Admissions Open Day",
    date: "2027-02-06",
    time: "10:00 AM – 2:00 PM",
    location: "Main Campus",
    image: IMAGES.classroom,
    summary: "Sample event: tour the campus, meet our teachers, and learn about our programmes.",
    description: [
      "Sample event: prospective parents and students are warmly invited to tour our classrooms, science and ICT labs, and library.",
      "Our admissions team will be on hand to answer questions about requirements, fees, and the online application.",
    ],
  },
  {
    slug: "sample-cultural-day",
    title: "Cultural Heritage Day",
    date: "2027-03-05",
    time: "9:30 AM – 2:30 PM",
    location: "School Grounds",
    image: IMAGES.friends,
    summary: "Sample event: music, dance, attire, and food celebrating Ghana's rich heritage.",
    description: [
      "Sample event: a vibrant celebration of Ghanaian culture featuring traditional drumming, dance, poetry, and cultural displays by every class.",
    ],
  },
  {
    slug: "sample-pta-meeting",
    title: "Termly Parent-Teacher Conference",
    date: "2026-11-20",
    time: "8:30 AM – 12:30 PM",
    location: "Classrooms & Hall",
    image: IMAGES.learning,
    summary: "Sample past event: one-on-one discussions between parents and teachers on student progress.",
    description: [
      "Sample past event: parents met with class and subject teachers to review mid-term progress and set goals for the remainder of the term.",
    ],
  },
];
