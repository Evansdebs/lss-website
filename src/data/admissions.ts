import type { ContentPage } from "./about";
import { IMAGES } from "./home";

export const classOptions = [
  "Creche",
  "Nursery 1",
  "Nursery 2",
  "Kindergarten 1",
  "Kindergarten 2",
  "Basic 1 (Primary)",
  "Basic 2 (Primary)",
  "Basic 3 (Primary)",
  "Basic 4 (Primary)",
  "Basic 5 (Primary)",
  "Basic 6 (Primary)",
  "JHS 1",
  "JHS 2",
  "JHS 3",
  "SHS 1",
  "SHS 2",
  "SHS 3",
] as const;

export const admissionsPages: Record<string, ContentPage> = {
  "": {
    title: "Admissions",
    eyebrow: "Join Our Community",
    description: "We welcome families who share our commitment to academic excellence, character, and holistic growth.",
    image: IMAGES.students,
    blocks: [
      {
        type: "split",
        eyebrow: "Welcome Prospective Families",
        heading: "A clear, supportive admissions journey",
        image: IMAGES.classroom,
        imageAlt: "Students in a bright classroom",
        body: [
          "Choosing the right school is one of the most important decisions a family makes. Our admissions team is here to guide you through every step — from your first enquiry to your child's first day.",
          "Applications are accepted for all available levels. You can submit an application online in minutes, or visit the admissions office for personal assistance.",
        ],
      },
      {
        type: "links",
        eyebrow: "Admissions Guide",
        heading: "Everything you need to know",
        items: [
          { title: "Admission Requirements", text: "Age guidelines and required documents.", href: "/admissions/requirements", image: IMAGES.books },
          { title: "Admission Process", text: "Four simple steps from enquiry to enrolment.", href: "/admissions/process", image: IMAGES.learning },
          { title: "School Fees", text: "Fee structure and payment information.", href: "/admissions/fees", image: IMAGES.group },
          { title: "Apply Online", text: "Complete our secure online application form.", href: "/admissions/apply", image: IMAGES.ict },
          { title: "Frequently Asked Questions", text: "Answers to common parent questions.", href: "/admissions/faq", image: IMAGES.friends },
        ],
      },
      {
        type: "cta",
        heading: "Ready to apply?",
        text: "Start your child's online application today and receive an instant reference number.",
      },
    ],
  },
  requirements: {
    title: "Admission Requirements",
    eyebrow: "Before You Apply",
    description: "Documents and age guidelines required for a smooth application.",
    image: IMAGES.books,
    blocks: [
      {
        type: "list",
        eyebrow: "Required Documents",
        heading: "What to prepare",
        description: "Copies can be uploaded during the online application or brought to the admissions office.",
        items: [
          "Copy of the child's Birth Certificate",
          "Two recent passport-sized photographs",
          "Most recent school report card (for Primary, JHS & SHS applicants)",
          "Transfer letter or testimonial from previous school (where applicable)",
          "Immunisation / health record (for Early Years applicants)",
          "Copy of parent or guardian's valid Ghana Card or ID",
        ],
      },
      {
        type: "table",
        eyebrow: "Age Guidelines",
        heading: "Entry age by level (sample)",
        sample: true,
        columns: ["Level", "Typical Age Range", "Assessment"],
        rows: [
          ["Creche & Nursery", "1 – 3 years", "Informal parent & child visit"],
          ["Kindergarten (KG 1–2)", "4 – 5 years", "Play-based readiness check"],
          ["Primary (Basic 1–6)", "6 – 11 years", "Literacy & numeracy placement"],
          ["Junior High (JHS 1–3)", "12 – 14 years", "Entrance assessment & interview"],
          ["Senior High (SHS 1–3)", "15 – 17 years", "BECE results & interview"],
        ],
        note: "Sample guidelines — confirm exact cut-off dates with the admissions office.",
      },
      {
        type: "cta",
        heading: "Have your documents ready?",
        text: "Proceed to our secure online application form.",
      },
    ],
  },
  process: {
    title: "Admission Process",
    eyebrow: "How to Apply",
    description: "Four clear steps from your initial application to welcoming your child on campus.",
    image: IMAGES.learning,
    blocks: [
      {
        type: "timeline",
        eyebrow: "Step by Step",
        heading: "The admissions journey",
        items: [
          { label: "Step 1", title: "Submit Online Application", text: "Complete the 4-step online form with student details, guardian contacts, and supporting documents. You will receive a unique application reference number." },
          { label: "Step 2", title: "Application Review & Campus Visit", text: "Our admissions office reviews your submission and invites your family for a campus tour and age-appropriate readiness check or placement assessment." },
          { label: "Step 3", title: "Offer of Admission", text: "Successful applicants receive an official offer letter along with the fee schedule, uniform list, and parent handbook." },
          { label: "Step 4", title: "Acceptance & Enrolment", text: "Confirm your child's place by completing registration and fee payment before the start of term." },
        ],
      },
      {
        type: "cta",
        heading: "Start Step 1 today",
        text: "The online application takes about 5 to 10 minutes to complete.",
      },
    ],
  },
  fees: {
    title: "School Fees",
    eyebrow: "Tuition & Payments",
    description: "Transparent fee information and flexible payment options for families.",
    image: IMAGES.group,
    blocks: [
      {
        type: "notice",
        heading: "Official fee schedule to be confirmed",
        text: "The table below shows the structure only. Official termly tuition and admission fees will be published here once confirmed by the school administration, or provided upon enquiry.",
      },
      {
        type: "table",
        eyebrow: "Fee Structure",
        heading: "Termly tuition overview (sample)",
        sample: true,
        columns: ["Level", "Admission Fee", "Termly Tuition", "Includes"],
        rows: [
          ["Creche & Nursery", "Contact Admissions", "Contact Admissions", "Tuition, learning materials"],
          ["Kindergarten", "Contact Admissions", "Contact Admissions", "Tuition, workbooks, activities"],
          ["Primary School", "Contact Admissions", "Contact Admissions", "Tuition, ICT & library access"],
          ["Junior High School", "Contact Admissions", "Contact Admissions", "Tuition, lab & exam prep"],
          ["Senior High School", "Contact Admissions", "Contact Admissions", "Tuition, lab & elective support"],
        ],
        note: "Optional services such as school bus transport, hot meals, and uniforms are billed separately.",
      },
      {
        type: "cards",
        eyebrow: "Payment Information",
        heading: "Convenient payment options",
        items: [
          { title: "Bank Deposit / Transfer", text: "Pay directly into the school's official bank account using the student's reference.", icon: "Scale" },
          { title: "Instalment Plans", text: "Flexible termly payment arrangements are available on request through the accounts office.", icon: "CalendarDays" },
          { title: "Sibling Discount", text: "Ask our admissions office about available discounts for families with more than one child enrolled.", icon: "Users" },
        ],
      },
      {
        type: "cta",
        heading: "Questions about fees?",
        text: "Contact our admissions office for the current fee schedule or apply online.",
      },
    ],
  },
};

export const admissionFaqs = [
  {
    q: "When are admissions open?",
    a: "Applications are accepted throughout the year for the upcoming academic year, and mid-year transfers are considered where spaces are available.",
  },
  {
    q: "How do I apply for my child?",
    a: "You can apply directly through our Online Application page. After submitting, you will receive a unique application reference number and our admissions team will contact you.",
  },
  {
    q: "Is there an entrance examination?",
    a: "Early years applicants have an informal, friendly visit. Applicants for Primary, JHS, and SHS take an age-appropriate placement assessment so we can support them effectively.",
  },
  {
    q: "Can we tour the school before applying?",
    a: "Yes. We warmly encourage prospective parents to visit the campus, meet our staff, and see classrooms in action. Use the Contact page to book a visit.",
  },
  {
    q: "How is my child's personal information protected?",
    a: "All application data and uploaded documents are stored securely and restricted strictly to authorised admissions administrators, in line with Ghana's Data Protection Act, 2012 (Act 843).",
  },
  {
    q: "Do you offer school bus transport and meals?",
    a: "Optional transport routes and nutritious school meals are available (sample — confirm routes and availability with the school office).",
  },
];
