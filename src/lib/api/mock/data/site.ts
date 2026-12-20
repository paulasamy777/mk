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
    { label: "years on the road", value: "5" },
    { label: "trips run", value: "62" },
    { label: "students travelled", value: "4,800" },
    { label: "partner schools", value: "38" },
  ],
  partnerSchools: [
    { id: "sch-riverside", name: "Riverside International School" },
    { id: "sch-ces", name: "CES" },
    { id: "sch-mes", name: "MES" },
    { id: "sch-hayah", name: "HAYAH" },
    { id: "sch-manhattan", name: "Manhattan Elite" },
    { id: "sch-akhnaton", name: "Akhnaton" },
    { id: "sch-sjs", name: "SJS" },
    { id: "sch-bse", name: "BSE" },
    { id: "sch-ndd", name: "NDD" },
    { id: "sch-sch", name: "SCH" },
    { id: "sch-cmd", name: "CMD" },
    { id: "sch-nbc", name: "NBC" },
    { id: "sch-oasis", name: "Oasis Language School" },
    { id: "sch-delta", name: "Delta American College" },
  ],
  destinations: mockDestinations,
  gallery: [
    { src: "/images/home/gallery-1.jpg", alt: "A group of students on a balcony above the sea" },
    { src: "/images/home/gallery-2.jpg", alt: "Students on an inflatable ride towed across the sea at Ain Sokhna" },
    { src: "/images/home/gallery-3.jpg", alt: "Two students on a jet ski" },
  ],
  films: [
    {
      id: "film-yacht",
      title: "Yacht day, Ain Sokhna",
      thumbnail: { src: "/images/home/film-1.jpg", alt: "A student jumping off a yacht into the sea" },
      url: "https://www.instagram.com/tripit.eg",
    },
    {
      id: "film-desert",
      title: "4x4 run, Ras Sudr",
      thumbnail: { src: "/images/home/film-2.jpg", alt: "Students waving from 4x4s on the dunes" },
      url: "https://www.instagram.com/tripit.eg",
    },
    {
      id: "film-banana",
      title: "Banana boat, Ain Sokhna",
      thumbnail: { src: "/images/home/film-3.jpg", alt: "Students on a banana boat out at sea" },
      url: "https://www.instagram.com/tripit.eg",
    },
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
      {
        id: "faq-p3",
        question: "Is the price on the site the full price?",
        answer: "Yes. The price you see has fees included. Optional add-ons are shown separately before you pay.",
      },
      {
        id: "faq-p4",
        question: "What if my child can't go any more?",
        answer:
          "Request a cancellation from My trips. The refund depends on how close to departure you cancel, as shown on the trip page.",
      },
    ],
    schools: [
      {
        id: "faq-s1",
        question: "How do we request a private trip?",
        answer: "Use Plan a Trip. A planner replies with a quote you can approve online.",
      },
      {
        id: "faq-s2",
        question: "How do parents book a school-only trip?",
        answer: "We give you a school code and a link. Only families with the code see your school's trip.",
      },
      {
        id: "faq-s3",
        question: "Can we see who has booked and paid?",
        answer: "Yes. School coordinators see bookings, permission slips and payments for their school.",
      },
    ],
    students: [
      {
        id: "faq-st1",
        question: "Can I room with a friend?",
        answer: "On trips that offer it, you can pick one friend after booking. The match must be mutual.",
      },
      {
        id: "faq-st2",
        question: "What should I bring?",
        answer: "Your National ID or passport, and the packing list posted in the trip's updates.",
      },
      {
        id: "faq-st3",
        question: "Will there be photos?",
        answer: "Yes. A photographer comes on most trips, and the album opens in your account after the trip.",
      },
    ],
  },
  wallet: { apple: false, google: false },
};
