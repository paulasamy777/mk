import type { Destination, SiteContent } from "@/types";

// Demo content only. The client replaces names, numbers and photos (UX-06).

export const mockDestinations: Destination[] = [
  { id: "ain-sokhna", name: "Ain Sokhna", image: { src: "/images/destinations/ain-sokhna.jpg", alt: "Ain Sokhna coastline" } },
  { id: "fayoum", name: "Fayoum", image: { src: "/images/destinations/fayoum.jpg", alt: "Fayoum desert dunes" } },
  { id: "ras-sudr", name: "Ras Sudr", image: { src: "/images/destinations/ras-sudr.jpg", alt: "Ras Sudr beach" } },
  { id: "galala", name: "Galala", image: { src: "/images/destinations/galala.jpg", alt: "Galala mountains" } },
];

export const mockSite: SiteContent = {
  contactLine: "Planners online Sunday to Thursday, 10 AM to 8 PM.",
  online: true,
  whatsappUrl: "https://wa.me/201000000000",
  email: "hello@tripit.example",
  phone: "+20 100 000 0000",
  social: {
    instagram: "https://www.instagram.com/tripit.eg",
    tiktok: "https://www.tiktok.com/@tripit.eg",
  },
  homeStats: [
    { label: "Students travelled", value: "12,000+" },
    { label: "Partner schools", value: "40+" },
    { label: "Trips run", value: "350+" },
  ],
  partnerSchools: [
    { id: "sch-riverside", name: "Riverside International School" },
    { id: "sch-oasis", name: "Oasis Language School" },
    { id: "sch-delta", name: "Delta American College" },
  ],
  destinations: mockDestinations,
  gallery: [
    { src: null, alt: "Students on the dunes at sunset" },
    { src: null, alt: "Group photo on the yacht" },
  ],
  films: [
    { id: "film-fayoum", title: "Fayoum 2026", thumbnail: { src: null, alt: "Fayoum film" }, url: "#" },
  ],
  faq: {
    parents: [
      {
        id: "faq-p1",
        question: "Can I pay in installments?",
        answer: "Yes. Pay a deposit and then installments. Every due date is shown before you pay.",
      },
      {
        id: "faq-p2",
        question: "Who supervises the students?",
        answer: "Every trip has trained trip managers and the school's own coordinators.",
      },
    ],
    schools: [
      {
        id: "faq-s1",
        question: "How do we request a private trip?",
        answer: "Use Plan a Trip. A planner replies with a quote you can approve online.",
      },
    ],
    students: [
      {
        id: "faq-st1",
        question: "Can I room with a friend?",
        answer: "On trips that offer it, you can pick one friend after booking. The match must be mutual.",
      },
    ],
  },
  wallet: { apple: false, google: false },
};
