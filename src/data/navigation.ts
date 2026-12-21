export type NavLink = { label: string; href: string; description?: string };
export type NavItem = { label: string; href: string; children?: NavLink[] };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About Us",
    href: "/about",
    children: [
      { label: "About the School", href: "/about", description: "Who we are and what we stand for" },
      { label: "School History", href: "/about/history", description: "Our journey through the years" },
      { label: "Mission & Vision", href: "/about/mission-vision", description: "The purpose that guides us" },
      { label: "Core Values", href: "/about/core-values", description: "Principles we live by" },
      { label: "School Leadership", href: "/about/leadership", description: "Meet our leadership team" },
      { label: "Headteacher's Message", href: "/about/headteacher-message", description: "A welcome from our head" },
      { label: "Teachers & Staff", href: "/about/staff", description: "Our dedicated educators" },
      { label: "Achievements", href: "/about/achievements", description: "Milestones and recognition" },
    ],
  },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "Academic Overview", href: "/academics", description: "Our approach to learning" },
      { label: "Curriculum", href: "/academics/curriculum", description: "What our students learn" },
      { label: "Creche & Nursery", href: "/academics/creche-nursery", description: "Early years foundation" },
      { label: "Kindergarten", href: "/academics/kindergarten", description: "Learning through play" },
      { label: "Primary School", href: "/academics/primary", description: "Building strong foundations" },
      { label: "Junior High School", href: "/academics/junior-high", description: "Preparing for BECE and beyond" },
      { label: "Senior High School", href: "/academics/senior-high", description: "Preparing for WASSCE and beyond" },
      { label: "Academic Calendar", href: "/academics/calendar", description: "Terms, holidays and key dates" },
      { label: "Examination & Assessment", href: "/academics/assessment", description: "How we measure progress" },
      { label: "Teaching & Learning", href: "/academics/teaching-learning", description: "Our classroom philosophy" },
    ],
  },
  {
    label: "Admissions",
    href: "/admissions",
    children: [
      { label: "Admissions Overview", href: "/admissions", description: "Start your journey with us" },
      { label: "Requirements", href: "/admissions/requirements", description: "What you need to apply" },
      { label: "Admission Process", href: "/admissions/process", description: "Step-by-step guide" },
      { label: "School Fees", href: "/admissions/fees", description: "Fees and payment information" },
      { label: "Apply Online", href: "/admissions/apply", description: "Submit an application" },
      { label: "FAQs", href: "/admissions/faq", description: "Common questions answered" },
    ],
  },
  {
    label: "Student Life",
    href: "/student-life",
    children: [
      { label: "Student Activities", href: "/student-life", description: "Life beyond the classroom" },
      { label: "Sports & Recreation", href: "/student-life/sports", description: "Teamwork and fitness" },
      { label: "Clubs & Societies", href: "/student-life/clubs", description: "Explore passions" },
      { label: "Cultural Activities", href: "/student-life/culture", description: "Celebrating heritage" },
      { label: "School Trips", href: "/student-life/trips", description: "Learning beyond the walls" },
      { label: "Student Leadership", href: "/student-life/leadership", description: "Developing young leaders" },
      { label: "Facilities", href: "/student-life/facilities", description: "Spaces that inspire" },
    ],
  },
  {
    label: "News & Events",
    href: "/news",
    children: [
      { label: "Latest News", href: "/news", description: "Stories from our school" },
      { label: "Events", href: "/events", description: "What's coming up" },
    ],
  },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
];

export const footerLinks = {
  quick: [
    { label: "About Us", href: "/about" },
    { label: "Admissions", href: "/admissions" },
    { label: "News", href: "/news" },
    { label: "Events", href: "/events" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ],
  academics: [
    { label: "Creche & Nursery", href: "/academics/creche-nursery" },
    { label: "Kindergarten", href: "/academics/kindergarten" },
    { label: "Primary School", href: "/academics/primary" },
    { label: "Junior High School", href: "/academics/junior-high" },
    { label: "Senior High School", href: "/academics/senior-high" },
    { label: "Academic Calendar", href: "/academics/calendar" },
  ],
};

/** SAMPLE announcements — managed from the admin dashboard in Phase 10. */
export const sampleAnnouncements = [
  { id: "1", message: "Admissions for the next academic year are now open (sample notice).", href: "/admissions" },
  { id: "2", message: "Upcoming: Speech & Prize-Giving Day (sample event).", href: "/events" },
];
