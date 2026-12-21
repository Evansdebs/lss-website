import type { ContentPage } from "./about";
import type { Block } from "@/components/shared/blocks";
import { IMAGES } from "./home";

const cta: Block = {
  type: "cta",
  heading: "Experience life at our school",
  text: "Book a campus tour or start your child's application today.",
};

export const studentLifePages: Record<string, ContentPage> = {
  "": {
    title: "Student Life",
    eyebrow: "Beyond the Classroom",
    description: "Where friendships are formed, talents are discovered, and confident leaders emerge.",
    image: IMAGES.friends,
    blocks: [
      {
        type: "split",
        eyebrow: "Holistic Education",
        heading: "Growing in mind, body, and character",
        image: IMAGES.group,
        imageAlt: "Students collaborating outdoors",
        body: [
          "Life at our school extends far beyond textbooks. Every week, students take part in sports, creative arts, clubs, cultural celebrations, and leadership opportunities.",
          "These experiences build resilience, teamwork, empathy, and joy in learning.",
        ],
      },
      {
        type: "links",
        eyebrow: "Explore Student Life",
        heading: "Activities and spaces",
        items: [
          { title: "Sports & Recreation", text: "Athletics, football, basketball, and house competitions.", href: "/student-life/sports", image: IMAGES.sports },
          { title: "Clubs & Societies", text: "STEM, robotics, debate, choir, and art clubs.", href: "/student-life/clubs", image: IMAGES.ict },
          { title: "Cultural Activities", text: "Celebrating Ghanaian heritage, music, and dance.", href: "/student-life/culture", image: IMAGES.friends },
          { title: "School Trips", text: "Educational excursions that bring lessons to life.", href: "/student-life/trips", image: IMAGES.learning },
          { title: "Student Leadership", text: "Prefects, student council, and peer mentoring.", href: "/student-life/leadership", image: IMAGES.student },
          { title: "School Facilities", text: "Labs, library, classrooms, and sports grounds.", href: "/student-life/facilities", image: IMAGES.classroom },
        ],
      },
      cta,
    ],
  },
  sports: {
    title: "Sports & Recreation",
    eyebrow: "Active & Healthy",
    description: "Building fitness, teamwork, and sportsmanship for every learner.",
    image: IMAGES.sports,
    blocks: [
      {
        type: "split",
        heading: "Teamwork on and off the field",
        image: IMAGES.play,
        imageAlt: "Students enjoying outdoor sports",
        body: [
          "Regular physical education and inter-house sports festivals help students stay active, build discipline, and learn how to win and lose with grace.",
        ],
      },
      {
        type: "list",
        eyebrow: "Programmes",
        heading: "Sporting activities (sample)",
        items: ["Football & Athletics", "Basketball & Volleyball", "Table Tennis & Badminton", "Swimming (where available)", "Annual Inter-House Sports Day", "Inter-School Competitions"],
      },
      cta,
    ],
  },
  clubs: {
    title: "Clubs & Societies",
    eyebrow: "Explore Passions",
    description: "Weekly clubs where learners pursue interests and develop new skills.",
    image: IMAGES.ict,
    blocks: [
      {
        type: "cards",
        eyebrow: "Sample Clubs",
        heading: "Something for every curiosity",
        items: [
          { title: "Coding & Robotics", text: "Problem-solving, digital design, and basic programming.", icon: "Lightbulb" },
          { title: "Debate & Writers' Club", text: "Public speaking, critical thinking, and creative writing.", icon: "BookOpen" },
          { title: "Science & Environment", text: "Experiments, sustainability projects, and school gardening.", icon: "FlaskConical" },
          { title: "Choir & Music", text: "Vocal training, instruments, and school performances.", icon: "Music" },
          { title: "Art & Craft", text: "Drawing, painting, sculpture, and visual expression.", icon: "Palette" },
          { title: "Cadet & Civic Club", text: "Discipline, citizenship, and community service.", icon: "ShieldCheck" },
        ],
      },
      cta,
    ],
  },
  culture: {
    title: "Cultural Activities",
    eyebrow: "Our Heritage",
    description: "Celebrating Ghana's rich traditions, music, dance, and diversity.",
    image: IMAGES.friends,
    blocks: [
      {
        type: "split",
        heading: "Rooted in heritage, open to the world",
        image: IMAGES.students,
        imageAlt: "Students celebrating at a school event",
        body: [
          "Through Cultural Heritage Day, traditional drumming and dance, drama performances, and language weeks, learners take pride in their identity while respecting others.",
        ],
      },
      cta,
    ],
  },
  trips: {
    title: "School Trips",
    eyebrow: "Learning Outside",
    description: "Supervised educational excursions that connect classroom learning to the real world.",
    image: IMAGES.learning,
    blocks: [
      {
        type: "cards",
        heading: "Memorable educational visits (sample)",
        items: [
          { title: "Museums & Heritage Sites", text: "Exploring Ghanaian history and culture first-hand.", icon: "Globe" },
          { title: "Science & Nature Centres", text: "Botanical gardens, wildlife reserves, and tech hubs.", icon: "FlaskConical" },
          { title: "Safety First", text: "Every trip is risk-assessed, supervised by staff, and requires parental consent.", icon: "ShieldCheck" },
        ],
      },
      cta,
    ],
  },
  leadership: {
    title: "Student Leadership",
    eyebrow: "Young Leaders",
    description: "Empowering students to serve their peers and lead with integrity.",
    image: IMAGES.student,
    blocks: [
      {
        type: "cards",
        heading: "Leadership pathways",
        items: [
          { title: "Prefectorial Board", text: "Senior students modelling school values and supporting daily life.", icon: "Award" },
          { title: "Class Captains", text: "Representing classmates and helping teachers organise activities.", icon: "Users" },
          { title: "House Captains", text: "Leading house spirit across academics, sports, and service.", icon: "Trophy" },
        ],
      },
      cta,
    ],
  },
  facilities: {
    title: "School Facilities",
    eyebrow: "Our Campus",
    description: "Modern, well-maintained learning spaces designed for safety and discovery.",
    image: IMAGES.classroom,
    blocks: [
      {
        type: "cards",
        eyebrow: "Campus Spaces",
        heading: "Built for 21st-century learning",
        items: [
          { title: "Modern Classrooms", text: "Bright, well-ventilated rooms designed for interactive learning.", icon: "GraduationCap" },
          { title: "ICT Laboratory", text: "Up-to-date computers and supervised internet access.", icon: "Globe" },
          { title: "Science Laboratory", text: "Equipped for practical physics, chemistry, and biology.", icon: "FlaskConical" },
          { title: "School Library", text: "A quiet reading and research hub stocked for every age.", icon: "BookOpen" },
          { title: "Playground & Sports", text: "Safe outdoor play areas, courts, and sports fields.", icon: "Trophy" },
          { title: "Sick Bay & Security", text: "Dedicated first-aid care and controlled campus access.", icon: "ShieldCheck" },
        ],
      },
      cta,
    ],
  },
};
