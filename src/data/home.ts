/**
 * SAMPLE homepage content. Stock photos from Unsplash (see public/images/CREDITS.md).
 * Replace with official school content and photography. News/events move to Supabase in Phase 9.
 */
export const img = (id: string, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMAGES = {
  hero: img("1580582932707-520aed937b7b", 2000),
  classroom: img("1509062522246-3755977927d7"),
  students: img("1427504494785-3a9ca7044f45"),
  studying: img("1571260899304-425eee4c7efc"),
  kidsClass: img("1588072432836-e10032774350"),
  kids: img("1546410531-bb4caa6b424d"),
  science: img("1532094349884-543bc11b234d"),
  library: img("1521587760476-6c12a4b040da"),
  sports: img("1461896836934-ffe607ba8211"),
  play: img("1529390079861-591de354faf5"),
  primary: img("1577896851231-70ef18881754"),
  lecture: img("1524178232363-1fb2b075b655"),
  group: img("1531545514256-b1400bc00f31"),
  ict: img("1498050108023-c5249f4df085"),
  friends: img("1543269865-cbf427effbad"),
  student: img("1544717305-2782549b5136"),
  books: img("1497633762265-9d179a990aa6"),
  learning: img("1503676260728-1c00da094a0b"),
};

export const features = [
  { icon: "GraduationCap", title: "Academic Excellence", text: "A rigorous, well-rounded curriculum that challenges every learner to reach their full potential." },
  { icon: "Users", title: "Qualified Teachers", text: "Dedicated, trained educators who know each child and nurture their individual strengths." },
  { icon: "Building2", title: "Modern Facilities", text: "Purpose-built classrooms, laboratories and learning spaces designed for 21st-century education." },
  { icon: "Sprout", title: "Student Development", text: "Character, confidence and leadership developed alongside academic achievement." },
  { icon: "ShieldCheck", title: "Safe Environment", text: "A secure, caring and inclusive campus where every child feels valued and protected." },
  { icon: "Trophy", title: "Extracurricular Activities", text: "Sports, arts, clubs and cultural programmes that broaden horizons and build friendships." },
] as const;

export const programmes = [
  { title: "Creche & Nursery", ages: "Ages 1â€“3", href: "/academics/creche-nursery", image: IMAGES.kids, text: "A warm, playful start to learning." },
  { title: "Kindergarten", ages: "Ages 4â€“5", href: "/academics/kindergarten", image: IMAGES.kidsClass, text: "Curiosity, creativity and early literacy." },
  { title: "Primary School", ages: "Basic 1â€“6", href: "/academics/primary", image: IMAGES.primary, text: "Strong foundations across every subject." },
  { title: "Junior High School", ages: "JHS 1â€“3", href: "/academics/junior-high", image: IMAGES.studying, text: "Preparing confidently for the BECE." },
  { title: "Senior High School", ages: "SHS 1â€“3", href: "/academics/senior-high", image: IMAGES.lecture, text: "Readiness for WASSCE and beyond." },
];

export const facilities = [
  { title: "Modern Classrooms", image: IMAGES.classroom, text: "Bright, well-equipped learning spaces." },
  { title: "ICT Laboratory", image: IMAGES.ict, text: "Digital skills for a connected world." },
  { title: "Science Laboratory", image: IMAGES.science, text: "Hands-on discovery and experimentation." },
  { title: "Library", image: IMAGES.library, text: "A quiet haven for reading and research." },
  { title: "Playground", image: IMAGES.play, text: "Safe outdoor space for play and growth." },
  { title: "Sports Facilities", image: IMAGES.sports, text: "Fields and courts for every athlete." },
];

export const studentLife = [
  { title: "Sports", image: IMAGES.sports, href: "/student-life/sports" },
  { title: "Cultural Activities", image: IMAGES.friends, href: "/student-life/culture" },
  { title: "Clubs & Societies", image: IMAGES.group, href: "/student-life/clubs" },
  { title: "Celebrations", image: IMAGES.students, href: "/student-life" },
  { title: "Educational Trips", image: IMAGES.learning, href: "/student-life/trips" },
  { title: "Student Leadership", image: IMAGES.student, href: "/student-life/leadership" },
];
