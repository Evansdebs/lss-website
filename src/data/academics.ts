import type { ContentPage } from "./about";
import type { Block } from "@/components/shared/blocks";
import { IMAGES } from "./home";

const cta: Block = { type: "cta", heading: "Ready to join us?", text: "Applications are open for all levels. Start your application online today." };

function level(o: {
  title: string; description: string; image: string; ages: string; overview: string[]; subjects: string[]; approach: { title: string; text: string; icon: Block extends never ? never : "Lightbulb" | "Users" | "Palette" | "FlaskConical" | "Brain" | "Heart" | "Globe" | "Calculator" | "BookOpen" | "Compass" | "Target" }[];
  objectives: string[]; activities: string[]; second: string;
}): ContentPage {
  return {
    title: o.title, description: o.description, image: o.image, eyebrow: o.ages,
    blocks: [
      { type: "split", eyebrow: "Overview", heading: `About our ${o.title}`, body: o.overview, image: o.second, imageAlt: `${o.title} learners in class` },
      { type: "list", eyebrow: "Curriculum", heading: "Subjects & learning areas", description: "Aligned with the Ghana Education Service curriculum (to be confirmed).", items: o.subjects },
      { type: "cards", eyebrow: "Teaching Approach", heading: "How we teach", items: o.approach },
      { type: "list", eyebrow: "Learning Objectives", heading: "What learners achieve", items: o.objectives },
      { type: "list", eyebrow: "Activities", heading: "Beyond the lesson", items: o.activities },
      cta,
    ],
  };
}

export const academicPages: Record<string, ContentPage> = {
  "": {
    title: "Academics",
    eyebrow: "Learning at Our School",
    description: "A coherent journey from the early years to senior high, built on strong foundations and high expectations.",
    image: IMAGES.lecture,
    blocks: [
      { type: "split", eyebrow: "Our Philosophy", heading: "Learning that is rigorous, joyful and relevant", image: IMAGES.studying, imageAlt: "Students studying together",
        body: ["We combine the national curriculum with active, enquiry-based teaching so that learners understand deeply, think critically and apply what they learn.", "Small class sizes, regular assessment and close partnership with parents ensure every child receives the support they need."] },
      { type: "links", eyebrow: "Levels", heading: "Our academic levels", items: [
        { title: "Creche & Nursery", text: "A warm, playful start.", href: "/academics/creche-nursery", image: IMAGES.kids },
        { title: "Kindergarten", text: "Curiosity and early literacy.", href: "/academics/kindergarten", image: IMAGES.kidsClass },
        { title: "Primary School", text: "Strong foundations.", href: "/academics/primary", image: IMAGES.primary },
        { title: "Junior High School", text: "Preparing for the BECE.", href: "/academics/junior-high", image: IMAGES.studying },
        { title: "Senior High School", text: "Preparing for WASSCE.", href: "/academics/senior-high", image: IMAGES.lecture },
      ] },
      { type: "links", eyebrow: "Resources", heading: "Academic information", items: [
        { title: "Curriculum", text: "What our students learn.", href: "/academics/curriculum", image: IMAGES.books },
        { title: "Academic Calendar", text: "Terms and key dates.", href: "/academics/calendar", image: IMAGES.classroom },
        { title: "Examination & Assessment", text: "How we measure progress.", href: "/academics/assessment", image: IMAGES.learning },
        { title: "Teaching & Learning", text: "Our classroom philosophy.", href: "/academics/teaching-learning", image: IMAGES.group },
      ] },
      cta,
    ],
  },
  curriculum: {
    title: "Curriculum", eyebrow: "What We Teach", image: IMAGES.books,
    description: "A broad, balanced curriculum aligned with national standards.",
    blocks: [
      { type: "split", heading: "Built on the national curriculum", image: IMAGES.studying, imageAlt: "Students reading", sample: true,
        body: ["Sample text: our curriculum follows the Ghana Education Service (GES) Standards-Based Curriculum at basic level and the Common Core Programme at JHS, enriched with additional programmes.", "Please confirm the official curriculum framework(s) used by the school."] },
      { type: "table", heading: "Curriculum by level", columns: ["Level", "Framework", "Key focus"], sample: true, rows: [
        ["Creche & Nursery", "Early Childhood (GES)", "Play, language, social skills"],
        ["Kindergarten", "KG Curriculum (GES)", "Literacy, numeracy, creativity"],
        ["Primary (B1–B6)", "Standards-Based Curriculum", "Core subjects and character"],
        ["JHS (B7–B9)", "Common Core Programme", "BECE preparation"],
        ["SHS (1–3)", "SHS Curriculum", "Electives and WASSCE preparation"],
      ], note: "Sample table — confirm with the school's academic office." },
      cta,
    ],
  },
  "creche-nursery": level({
    title: "Creche & Nursery", ages: "Ages 1–3", image: IMAGES.kids, second: IMAGES.play,
    description: "A safe, loving and stimulating start to every child's learning journey.",
    overview: ["Our early years setting provides a nurturing, home-like environment where young children feel secure and confident.", "Through play, songs and stories, children develop language, social skills and a love of learning."],
    subjects: ["Language & communication", "Early numeracy", "Creative arts & music", "Physical development", "Personal & social development", "Exploring the world around us"],
    approach: [{ title: "Learning through play", text: "Purposeful play builds key skills.", icon: "Palette" }, { title: "Small groups", text: "High adult-to-child ratios.", icon: "Users" }, { title: "Caring routines", text: "Consistent, comforting daily rhythms.", icon: "Heart" }],
    objectives: ["Develop confidence and independence", "Build early language and vocabulary", "Recognise shapes, colours and numbers", "Learn to share and cooperate", "Develop fine and gross motor skills"],
    activities: ["Storytime and rhymes", "Sand and water play", "Music and movement", "Outdoor play", "Arts and crafts"],
  }),
  kindergarten: level({
    title: "Kindergarten", ages: "KG 1–2", image: IMAGES.kidsClass, second: IMAGES.kids,
    description: "Building curiosity, creativity and early literacy and numeracy.",
    overview: ["Kindergarten prepares children for primary school through structured, engaging activities.", "Children learn to read, write and count while developing creativity and social skills."],
    subjects: ["Language & literacy", "Numeracy", "Creative arts", "Our world, our people", "Physical education", "Religious & moral education"],
    approach: [{ title: "Hands-on learning", text: "Concrete materials and exploration.", icon: "Lightbulb" }, { title: "Phonics-based reading", text: "Systematic early reading.", icon: "BookOpen" }, { title: "Creative expression", text: "Art, drama and music daily.", icon: "Palette" }],
    objectives: ["Read simple words and sentences", "Write letters and their names", "Count and understand numbers to 100", "Express ideas confidently", "Follow routines and instructions"],
    activities: ["Show-and-tell", "Field walks", "Drama and role play", "Cultural celebrations", "Sports day"],
  }),
  primary: level({
    title: "Primary School", ages: "Basic 1–6", image: IMAGES.primary, second: IMAGES.classroom,
    description: "Strong foundations across every subject, with character at the core.",
    overview: ["Our primary school builds secure foundations in literacy, numeracy and science while nurturing values and curiosity.", "Learners grow in independence, collaboration and critical thinking."],
    subjects: ["English Language", "Mathematics", "Science", "Our World, Our People", "Ghanaian Language", "Religious & Moral Education", "Creative Arts", "Physical Education", "Computing", "French"],
    approach: [{ title: "Enquiry-based", text: "Questions drive learning.", icon: "Lightbulb" }, { title: "Differentiated", text: "Support and stretch for every learner.", icon: "Target" }, { title: "Collaborative", text: "Group work and projects.", icon: "Users" }],
    objectives: ["Read fluently and write clearly", "Master core mathematical skills", "Think scientifically", "Use digital tools responsibly", "Demonstrate good character"],
    activities: ["Clubs and societies", "Spelling bees and quizzes", "Educational trips", "Sports and games", "Cultural festivals"],
  }),
  "junior-high": level({
    title: "Junior High School", ages: "JHS 1–3", image: IMAGES.studying, second: IMAGES.lecture,
    description: "Preparing learners confidently for the BECE and the next stage.",
    overview: ["Our JHS programme deepens subject knowledge and builds the study habits needed for success in the BECE.", "Careers guidance helps learners make informed choices for senior high."],
    subjects: ["English Language", "Mathematics", "Integrated Science", "Social Studies", "Computing", "Career Technology", "Creative Arts & Design", "Religious & Moral Education", "Ghanaian Language", "French"],
    approach: [{ title: "Exam readiness", text: "Structured revision and mock exams.", icon: "Target" }, { title: "Practical science", text: "Regular laboratory work.", icon: "FlaskConical" }, { title: "Guidance", text: "Mentoring and career counselling.", icon: "Compass" }],
    objectives: ["Achieve strong BECE outcomes", "Develop independent study skills", "Apply knowledge to real problems", "Explore career interests", "Lead and serve others"],
    activities: ["Debate and quiz clubs", "Science and maths competitions", "Leadership roles", "Inter-school sports", "Excursions"],
  }),
  "senior-high": level({
    title: "Senior High School", ages: "SHS 1–3", image: IMAGES.lecture, second: IMAGES.group,
    description: "Specialised study preparing students for WASSCE, university and life.",
    overview: ["Where offered, our SHS programme provides core and elective subjects with strong preparation for the WASSCE.", "Please confirm whether the school offers Senior High School and which programmes are available."],
    subjects: ["Core: English, Mathematics, Integrated Science, Social Studies", "General Science (sample elective)", "General Arts (sample elective)", "Business (sample elective)", "Visual Arts (sample elective)", "ICT"],
    approach: [{ title: "Specialist teachers", text: "Subject experts for electives.", icon: "Brain" }, { title: "University readiness", text: "Research and independent study.", icon: "Globe" }, { title: "Mentorship", text: "Personal academic guidance.", icon: "Compass" }],
    objectives: ["Excel in the WASSCE", "Build critical and analytical thinking", "Prepare for tertiary education", "Develop leadership and responsibility"],
    activities: ["Model United Nations", "Science and technology fairs", "Prefectship", "Sports and athletics", "Community service"],
  }),
  calendar: {
    title: "Academic Calendar", eyebrow: "Key Dates", image: IMAGES.classroom,
    description: "Term dates, holidays and important events for the academic year.",
    blocks: [
      { type: "table", heading: "Academic year (sample)", columns: ["Term", "Begins", "Mid-term break", "Ends"], sample: true, rows: [
        ["First Term", "Date TBC", "Date TBC", "Date TBC"], ["Second Term", "Date TBC", "Date TBC", "Date TBC"], ["Third Term", "Date TBC", "Date TBC", "Date TBC"],
      ], note: "Official dates will be published once confirmed. A downloadable calendar will be available from the Downloads section." },
      { type: "links", eyebrow: "Stay informed", heading: "Upcoming events", items: [{ title: "Events calendar", text: "See all upcoming school events.", href: "/events", image: IMAGES.group }] },
    ],
  },
  assessment: {
    title: "Examination & Assessment", eyebrow: "Measuring Progress", image: IMAGES.learning,
    description: "How we track, support and celebrate every learner's progress.",
    blocks: [
      { type: "cards", heading: "Our assessment approach", items: [
        { title: "Continuous Assessment", text: "Classwork, projects and homework throughout the term.", icon: "BookOpen" },
        { title: "End-of-Term Exams", text: "Formal examinations each term.", icon: "Target" },
        { title: "National Examinations", text: "Preparation for BECE and WASSCE.", icon: "GraduationCap" },
        { title: "Report Cards", text: "Detailed termly reports for parents.", icon: "Star" },
        { title: "Parent Conferences", text: "Regular meetings to discuss progress.", icon: "Users" },
        { title: "Learning Support", text: "Extra help where it is needed.", icon: "Heart" },
      ] },
    ],
  },
  "teaching-learning": {
    title: "Teaching & Learning", eyebrow: "In the Classroom", image: IMAGES.group,
    description: "Our philosophy of effective, engaging and inclusive teaching.",
    blocks: [
      { type: "split", heading: "Every lesson, every learner", image: IMAGES.classroom, imageAlt: "Teacher leading a lesson",
        body: ["We believe great teaching combines clear explanation, active practice and timely feedback.", "Lessons are planned to engage different learning styles, and technology is used purposefully to deepen understanding."] },
      { type: "cards", heading: "Principles of our teaching", columns: 4, items: [
        { title: "Active learning", text: "Learners do, discuss and discover.", icon: "Lightbulb" },
        { title: "Feedback", text: "Regular, specific and actionable.", icon: "Target" },
        { title: "Inclusion", text: "Every learner supported.", icon: "Heart" },
        { title: "Digital literacy", text: "Technology used purposefully.", icon: "Globe" },
      ] },
      cta,
    ],
  },
};
