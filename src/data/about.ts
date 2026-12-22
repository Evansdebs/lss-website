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
        body: ["Our school offers a complete educational journey from Creche to Junior High, guided by qualified teachers and a supportive community.", "We believe every child can succeed when they are known, challenged and encouraged."] },
      { type: "cards", eyebrow: "What Defines Us", heading: "The pillars of our school", items: [
        { title: "Academic Rigour", text: "High expectations supported by excellent teaching.", icon: "GraduationCap" },
        { title: "Strong Values", text: "Integrity, respect and responsibility in all we do.", icon: "Heart" },
        { title: "Whole-Child Growth", text: "Sports, arts and leadership alongside academics.", icon: "Sparkles" },
      ] },
      { type: "links", eyebrow: "Explore", heading: "Learn more about us", items: [
        { title: "School History", text: "Our journey through the years.", href: "/about/history", image: IMAGES.books },
        { title: "Mission & Vision", text: "The purpose that guides us.", href: "/about/mission-vision", image: IMAGES.group },
        { title: "Core Values", text: "The principles we live by.", href: "/about/core-values", image: IMAGES.friends },
        { title: "Headteacher's Message", text: "A personal welcome.", href: "/about/headteacher-message", image: IMAGES.student },
        { title: "Achievements & Awards", text: "Celebrating our students.", href: "/about/achievements", image: IMAGES.group },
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
      { type: "timeline", eyebrow: "Milestones", heading: "Key moments in our journey", items: [
        { label: "Foundation", title: "Founding", text: "The school opens its doors to its first pupils with a commitment to holistic education." },
        { label: "Growth", title: "Expansion of the primary school", text: "New classrooms and additional classes are established to welcome growing enrolment." },
        { label: "Junior High", title: "Junior High School established", text: "The school extends to Junior High School level, preparing learners for the BECE." },
        { label: "Campus", title: "Dedicated learning spaces", text: "Science, ICT, and library facilities expand hands-on learning." },
        { label: "Today", title: "A thriving community", text: "The school continues to grow while staying true to its founding values." },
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
        { title: "Our Mission", text: "To provide quality, holistic education that equips learners with knowledge, skills and values to excel and contribute positively to society.", icon: "Target" },
        { title: "Our Vision", text: "To be a leading centre of learning that nurtures confident, innovative and responsible citizens of Ghana and the world.", icon: "Compass" },
      ] },
      { type: "quote", quote: "Every child deserves an education that awakens curiosity and builds character.", author: "Our Guiding Principle" },
    ],
  },
  "core-values": {
    title: "Core Values",
    eyebrow: "What We Believe",
    description: "The principles that shape our culture and guide our students.",
    image: IMAGES.friends,
    blocks: [
      { type: "cards", eyebrow: "Principles", heading: "Our core values", items: [
        { title: "Integrity", text: "Being honest and doing what is right, even when no one is watching.", icon: "Scale" },
        { title: "Respect", text: "Valuing every person, culture and opinion.", icon: "Handshake" },
        { title: "Excellence", text: "Giving our best in learning, work and play.", icon: "Trophy" },
        { title: "Responsibility", text: "Owning our actions and caring for our community.", icon: "ShieldCheck" },
        { title: "Curiosity", text: "Asking questions and loving to learn.", icon: "Lightbulb" },
        { title: "Compassion", text: "Showing kindness and empathy to others.", icon: "Heart" },
      ] },
    ],
  },
  "headteacher-message": {
    title: "Headteacher's Message",
    eyebrow: "A Personal Welcome",
    description: "A message to families from our headteacher.",
    image: IMAGES.student,
    blocks: [
      { type: "split", heading: "Welcome to our school community", image: IMAGES.learning, imageAlt: "Headteacher welcome",
        body: ["Dear parents, guardians and friends,", "It is my privilege to welcome you. Our school is a place where children are encouraged to think deeply, act kindly and aim high. Together with our dedicated staff and supportive families, we create an environment in which every learner can flourish.", "I invite you to explore our website, visit our campus and discover what makes our community special."] },
    ],
  },
  achievements: {
    title: "Achievements & Awards",
    eyebrow: "Recognition",
    description: "Celebrating the accomplishments of our students and staff.",
    image: IMAGES.group,
    blocks: [
      { type: "cards", eyebrow: "Excellence", heading: "Areas of student achievement", columns: 4, items: [
        { title: "Academic Results", text: "Strong foundation and BECE readiness.", icon: "GraduationCap" },
        { title: "Competitions", text: "Quizzes, debates and science fairs.", icon: "Trophy" },
        { title: "Sports", text: "Inter-house and inter-school sporting spirit.", icon: "Award" },
        { title: "Arts & Culture", text: "Music, drama and cultural festivals.", icon: "Music" },
      ] },
      { type: "cta", heading: "Celebrate your child's potential", text: "Discover how we nurture talent inside and outside the classroom." },
    ],
  },
};
