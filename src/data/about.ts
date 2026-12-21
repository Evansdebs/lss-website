import type { Block } from "@/components/shared/blocks";
import { IMAGES } from "./home";

export type ContentPage = { title: string; description: string; image: string; eyebrow?: string; blocks: Block[] };

/** SAMPLE content for About pages. Never replace with invented facts — use official information only. */
export const aboutPages: Record<string, ContentPage> = {
  "": {
    title: "About Our School",
    eyebrow: "Who We Are",
    description: "A values-driven learning community dedicated to nurturing confident, capable and caring young people.",
    image: IMAGES.students,
    blocks: [
      { type: "split", eyebrow: "Our Story in Brief", heading: "Education that shapes character as well as minds", sample: true, image: IMAGES.learning, imageAlt: "Pupils learning together in class",
        body: ["Sample text: our school offers a complete educational journey from the early years to senior high, guided by qualified teachers and a supportive community.", "We believe every child can succeed when they are known, challenged and encouraged. Replace this introduction with the school's official profile."] },
      { type: "cards", eyebrow: "What Defines Us", heading: "The pillars of our school", items: [
        { title: "Academic Rigour", text: "High expectations supported by excellent teaching.", icon: "GraduationCap" },
        { title: "Strong Values", text: "Integrity, respect and responsibility in all we do.", icon: "Heart" },
        { title: "Whole-Child Growth", text: "Sports, arts and leadership alongside academics.", icon: "Sparkles" },
      ] },
      { type: "links", eyebrow: "Explore", heading: "Learn more about us", items: [
        { title: "School History", text: "Our journey through the years.", href: "/about/history", image: IMAGES.books },
        { title: "Mission & Vision", text: "The purpose that guides us.", href: "/about/mission-vision", image: IMAGES.group },
        { title: "Core Values", text: "The principles we live by.", href: "/about/core-values", image: IMAGES.friends },
        { title: "School Leadership", text: "Meet the team leading the school.", href: "/about/leadership", image: IMAGES.lecture },
        { title: "Headteacher's Message", text: "A personal welcome.", href: "/about/headteacher-message", image: IMAGES.student },
        { title: "Teachers & Staff", text: "Our dedicated educators.", href: "/about/staff", image: IMAGES.classroom },
      ] },
      { type: "cta", heading: "Come and see our school", text: "We welcome families to visit, meet our teachers and experience our community." },
    ],
  },
  history: {
    title: "School History",
    eyebrow: "Our Journey",
    description: "The story of how our school grew into the community it is today.",
    image: IMAGES.books,
    blocks: [
      { type: "notice", heading: "Official history required", text: "The milestones below are placeholders. Please supply the school's founding date and verified historical milestones." },
      { type: "timeline", eyebrow: "Milestones", heading: "Key moments", sample: true, items: [
        { label: "Year TBC", title: "Founding", text: "The school opens its doors to its first pupils." },
        { label: "Year TBC", title: "Expansion of the primary school", text: "New classrooms and additional classes are added." },
        { label: "Year TBC", title: "Junior High School established", text: "The school extends to JHS level." },
        { label: "Year TBC", title: "New facilities", text: "Science and ICT laboratories open." },
        { label: "Today", title: "A growing community", text: "The school continues to grow while staying true to its founding values." },
      ] },
    ],
  },
  "mission-vision": {
    title: "Mission & Vision",
    eyebrow: "Our Purpose",
    description: "The statements that guide every decision we make.",
    image: IMAGES.group,
    blocks: [
      { type: "cards", heading: "What we strive for", columns: 2, items: [
        { title: "Our Mission (sample)", text: "To provide quality, holistic education that equips learners with knowledge, skills and values to excel and contribute positively to society.", icon: "Target" },
        { title: "Our Vision (sample)", text: "To be a leading centre of learning that nurtures confident, innovative and responsible citizens of Ghana and the world.", icon: "Compass" },
      ] },
      { type: "quote", quote: "Every child deserves an education that awakens curiosity and builds character.", author: "School motto placeholder", sample: true },
      { type: "notice", heading: "Replace with official statements", text: "Please provide the school's approved mission statement, vision statement and motto." },
    ],
  },
  "core-values": {
    title: "Core Values",
    eyebrow: "What We Believe",
    description: "The principles that shape our culture and guide our students.",
    image: IMAGES.friends,
    blocks: [
      { type: "cards", eyebrow: "Sample values", heading: "Our core values", items: [
        { title: "Integrity", text: "Being honest and doing what is right, even when no one is watching.", icon: "Scale" },
        { title: "Respect", text: "Valuing every person, culture and opinion.", icon: "Handshake" },
        { title: "Excellence", text: "Giving our best in learning, work and play.", icon: "Trophy" },
        { title: "Responsibility", text: "Owning our actions and caring for our community.", icon: "ShieldCheck" },
        { title: "Curiosity", text: "Asking questions and loving to learn.", icon: "Lightbulb" },
        { title: "Compassion", text: "Showing kindness and empathy to others.", icon: "Heart" },
      ] },
    ],
  },
  leadership: {
    title: "School Leadership",
    eyebrow: "Our Team",
    description: "The leaders guiding our school's vision and daily life.",
    image: IMAGES.lecture,
    blocks: [
      { type: "people", heading: "Leadership team", description: "Names and photographs will be added once supplied and consented to.", items: [
        { role: "Headteacher" }, { role: "Deputy Headteacher (Academics)" }, { role: "Deputy Headteacher (Administration)" }, { role: "Head of Early Years" },
        { role: "Head of Primary" }, { role: "Head of JHS" }, { role: "Head of SHS" }, { role: "School Administrator" },
      ] },
      { type: "cards", heading: "Governance", columns: 2, items: [
        { title: "Board of Governors", text: "Provides strategic oversight and accountability. Details to be supplied.", icon: "Users" },
        { title: "Parent-Teacher Association", text: "Partners with the school to support learners. Details to be supplied.", icon: "Handshake" },
      ] },
    ],
  },
  "headteacher-message": {
    title: "Headteacher's Message",
    eyebrow: "A Personal Welcome",
    description: "A message to families from our headteacher.",
    image: IMAGES.student,
    blocks: [
      { type: "split", heading: "Welcome to our school community", sample: true, image: IMAGES.learning, imageAlt: "Headteacher photograph placeholder",
        body: ["Dear parents, guardians and friends,", "Sample message: it is my privilege to welcome you. Our school is a place where children are encouraged to think deeply, act kindly and aim high. Together with our dedicated staff and supportive families, we create an environment in which every learner can flourish.", "I invite you to explore our website, visit our campus and discover what makes our community special.", "— Headteacher Name (to be confirmed)"] },
    ],
  },
  staff: {
    title: "Teachers & Staff",
    eyebrow: "Our People",
    description: "Qualified, caring professionals committed to every learner.",
    image: IMAGES.classroom,
    blocks: [
      { type: "cards", heading: "Our approach to staffing", items: [
        { title: "Qualified Educators", text: "Teachers hold recognised teaching qualifications.", icon: "GraduationCap" },
        { title: "Continuous Development", text: "Regular professional training and workshops.", icon: "BookOpen" },
        { title: "Pastoral Care", text: "Staff dedicated to wellbeing and guidance.", icon: "Heart" },
      ] },
      { type: "people", heading: "Staff directory", description: "Staff profiles will be published from the admin dashboard with each person's consent.", items: [
        { role: "Class Teacher — Early Years" }, { role: "Class Teacher — Primary" }, { role: "Mathematics Teacher" }, { role: "English Teacher" },
        { role: "Science Teacher" }, { role: "ICT Teacher" }, { role: "Guidance & Counselling" }, { role: "School Nurse" },
      ] },
    ],
  },
  achievements: {
    title: "Achievements & Awards",
    eyebrow: "Recognition",
    description: "Celebrating the accomplishments of our students and staff.",
    image: IMAGES.group,
    blocks: [
      { type: "notice", heading: "Awaiting verified achievements", text: "We do not publish invented awards. Please supply verified achievements, results and recognitions, and they will be displayed here." },
      { type: "cards", eyebrow: "Categories", heading: "Areas we will showcase", columns: 4, items: [
        { title: "Academic Results", text: "BECE and WASSCE performance.", icon: "GraduationCap" },
        { title: "Competitions", text: "Quizzes, debates and science fairs.", icon: "Trophy" },
        { title: "Sports", text: "Inter-school sporting success.", icon: "Award" },
        { title: "Arts & Culture", text: "Music, drama and cultural festivals.", icon: "Music" },
      ] },
    ],
  },
};
