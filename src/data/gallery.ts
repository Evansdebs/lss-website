import { IMAGES } from "./home";

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: "Campus" | "Academics" | "Sports" | "Student Life";
  aspect: "tall" | "wide" | "square";
};

export type GalleryVideo = {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
  category: string;
  description: string;
};

/** SAMPLE gallery items — managed via Supabase Storage + Admin Dashboard in Phases 9–10. */
export const galleryPhotos: GalleryPhoto[] = [
  { id: "1", src: IMAGES.hero, alt: "School campus exterior", caption: "Main campus grounds (sample)", category: "Campus", aspect: "wide" },
  { id: "2", src: IMAGES.classroom, alt: "Interactive classroom lesson", caption: "Engaged learning in our bright classrooms (sample)", category: "Academics", aspect: "square" },
  { id: "3", src: IMAGES.science, alt: "Science laboratory experiment", caption: "Hands-on discovery in the science lab (sample)", category: "Academics", aspect: "tall" },
  { id: "4", src: IMAGES.sports, alt: "Students on the sports field", caption: "Inter-house sports day action (sample)", category: "Sports", aspect: "wide" },
  { id: "5", src: IMAGES.library, alt: "School library shelves and study area", caption: "Quiet reading time in the library (sample)", category: "Campus", aspect: "square" },
  { id: "6", src: IMAGES.friends, alt: "Students smiling together", caption: "Friendships and community spirit (sample)", category: "Student Life", aspect: "tall" },
  { id: "7", src: IMAGES.ict, alt: "ICT computer laboratory", caption: "Building digital literacy in the ICT lab (sample)", category: "Academics", aspect: "wide" },
  { id: "8", src: IMAGES.kidsClass, alt: "Early years learning", caption: "Creative play in Kindergarten (sample)", category: "Student Life", aspect: "square" },
  { id: "9", src: IMAGES.play, alt: "Outdoor recreation", caption: "Safe outdoor playground (sample)", category: "Sports", aspect: "square" },
];

export const galleryVideos: GalleryVideo[] = [
  {
    id: "v1",
    title: "Campus Tour Highlight (Sample)",
    duration: "2:15",
    thumbnail: IMAGES.hero,
    category: "Campus",
    description: "A quick look around our classrooms, laboratories, library, and sports grounds.",
  },
  {
    id: "v2",
    title: "Annual Science & Innovation Fair (Sample)",
    duration: "1:45",
    thumbnail: IMAGES.science,
    category: "Academics",
    description: "Students presenting their creative projects and experiments.",
  },
  {
    id: "v3",
    title: "Sports & Cultural Highlights (Sample)",
    duration: "3:05",
    thumbnail: IMAGES.sports,
    category: "Student Life",
    description: "Celebrating teamwork, music, and school spirit across the year.",
  },
];
