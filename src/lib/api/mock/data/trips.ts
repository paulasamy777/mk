import type { Trip, TripSummary } from "@/types";
import { mockDestinations } from "./site";

/**
 * Mock trips covering every booking state (WEB-36):
 *  - fayoum-desert-escape  open, SCHOOL-ONLY (unlock with code RIVERSIDE27), guardian + IDs + room with a friend
 *  - sokhna-sea-days       open, public, pay in full with discount, spots left shown
 *  - ras-sudr-seniors      closing soon, public, deposit + installments
 *  - galala-weekend        booking closed
 *  - sokhna-yacht-weekend  sold out (no waitlist)
 *  - galala-lookout        closing soon, public day trip, spots left shown
 *  - sokhna-watersports    closing soon, public day trip
 * Prices are integer piastres: 1450000 = EGP 14,500.
 */

const [sokhna, fayoum, rasSudr, galala] = mockDestinations;

export const MOCK_SCHOOL_CODES: Record<
  string,
  { schoolId: string; schoolName: string; slug: string }
> = {
  RIVERSIDE27: {
    schoolId: "sch-riverside",
    schoolName: "Riverside International School",
    slug: "fayoum-desert-escape",
  },
};

const baseTrip = {
  status: "published",
  lateFee: { kind: "none" },
  discounts: { payInFull: null, sibling: null },
  addons: [],
  transportAndStay: [
    "Air-conditioned coach from school",
    "Hotel rooms of 3 to 4 students",
  ],
  included: [
    "Transport",
    "Accommodation",
    "All meals listed in the itinerary",
    "Activities",
  ],
  notIncluded: ["Personal spending", "Optional add-ons"],
  importantInfo: [
    "Bring your National ID or passport.",
    "Departure is from the school gate.",
  ],
  updates: [],
  requireGuardian: false,
  documents: { required: false, deadline: null },
  terms: {
    agency: { version: "3", url: "/images/06-TripIt-Logo.png" },
    school: null,
  },
  roomWithFriend: {
    enabled: false,
    opensAt: null,
    closesAt: null,
    peerLimit: 1,
    closedByAdmin: false,
  },
  cancellationTiers: [
    { minDaysBeforeDeparture: 30, refundPercent: 100 },
    { minDaysBeforeDeparture: 14, refundPercent: 50 },
    { minDaysBeforeDeparture: 0, refundPercent: 0 },
  ],
} satisfies Partial<Trip>;

export const mockTrips: Trip[] = [
  {
    ...baseTrip,
    id: "trip-fayoum-2027",
    slug: "fayoum-desert-escape",
    name: "Fayoum Desert Escape",
    destination: fayoum,
    coverImage: {
      src: "/images/trips/fayoum-desert-escape.jpg",
      alt: "Aerial view of the Fayoum lake and dunes",
    },
    summary:
      "Three days of dunes, Wadi El Rayan waterfalls and a night camp under the stars.",
    startDate: "2027-03-12",
    endDate: "2027-03-14",
    visibility: "school",
    school: { id: "sch-riverside", name: "Riverside International School" },
    bookingState: "open",
    price: 1450000,
    priceUnit: "per_student",
    bookingDeadline: "2027-02-20T23:59:00+02:00",
    seats: { soldOut: false, showSpotsLeft: false, left: null },
    paymentOptions: { payInFull: true, deposit: true },
    plans: [
      {
        id: "plan-fayoum-3",
        name: "Deposit + 2 installments",
        deposit: 450000,
        installments: [
          { label: "Installment 1", amount: 500000, dueDate: "2027-01-15" },
          { label: "Installment 2", amount: 500000, dueDate: "2027-02-15" },
        ],
      },
    ],
    lateFee: { kind: "fixed", amount: 25000, graceDays: 3 },
    discounts: {
      payInFull: { kind: "percent", value: 5 },
      sibling: { kind: "fixed", value: 50000, stacksWithPayInFull: false },
    },
    addons: [{ id: "addon-quad", name: "Quad biking", price: 60000 }],
    itinerary: [
      {
        day: 1,
        title: "Drive to Fayoum",
        description:
          "Leave school at 7 AM, lunch at the lake, sandboarding at sunset.",
        meals: ["lunch", "dinner"],
        overnight: "Desert camp",
      },
      {
        day: 2,
        title: "Wadi El Rayan",
        description: "Waterfalls, Magic Lake and a stargazing night.",
        meals: ["breakfast", "lunch", "dinner"],
        overnight: "Desert camp",
      },
      {
        day: 3,
        title: "Back to Cairo",
        description: "Pottery village visit, then the drive home.",
        meals: ["breakfast", "lunch"],
        overnight: null,
      },
    ],
    updates: [
      {
        id: "upd-1",
        postedAt: "2026-12-10T12:00:00+02:00",
        title: "Packing list is live",
        body: "Warm layers for the night camp. Full list in Important info.",
      },
    ],
    requireGuardian: true,
    documents: { required: true, deadline: "2027-02-25T23:59:00+02:00" },
    roomWithFriend: {
      enabled: true,
      opensAt: "2027-01-10T10:00:00+02:00",
      closesAt: "2027-03-01T23:59:00+02:00",
      peerLimit: 1,
      closedByAdmin: false,
    },
  },
  {
    ...baseTrip,
    id: "trip-sokhna-days-2027",
    slug: "sokhna-sea-days",
    name: "Sokhna Sea Days",
    destination: sokhna,
    coverImage: {
      src: "/images/trips/sokhna-sea-days.jpg",
      alt: "Students on a banana boat at Ain Sokhna",
    },
    summary: "Two days of sea, banana boats and beach games.",
    startDate: "2027-05-07",
    endDate: "2027-05-08",
    visibility: "public",
    school: null,
    bookingState: "open",
    price: 640000,
    priceUnit: "per_person",
    bookingDeadline: "2027-04-30T23:59:00+02:00",
    seats: { soldOut: false, showSpotsLeft: true, left: 18 },
    paymentOptions: { payInFull: true, deposit: false },
    plans: [],
    discounts: { payInFull: { kind: "fixed", value: 30000 }, sibling: null },
    itinerary: [
      {
        day: 1,
        title: "Beach day",
        description: "Arrive by noon, water sports all afternoon.",
        meals: ["lunch", "dinner"],
        overnight: "Sokhna resort",
      },
      {
        day: 2,
        title: "Morning swim and home",
        description: "Free morning, lunch, then the drive back.",
        meals: ["breakfast", "lunch"],
        overnight: null,
      },
    ],
  },
  {
    ...baseTrip,
    id: "trip-ras-sudr-2027",
    slug: "ras-sudr-seniors",
    name: "Ras Sudr Seniors",
    destination: rasSudr,
    coverImage: {
      src: "/images/trips/ras-sudr-seniors.jpg",
      alt: "Students waving from jeeps in the Ras Sudr desert",
    },
    summary:
      "The senior trip: kitesurf lessons, beach party and a sunrise hike.",
    startDate: "2027-04-23",
    endDate: "2027-04-25",
    visibility: "public",
    school: null,
    bookingState: "closing_soon",
    price: 990000,
    priceUnit: "per_person",
    bookingDeadline: "2026-12-24T23:59:00+02:00",
    seats: { soldOut: false, showSpotsLeft: false, left: null },
    paymentOptions: { payInFull: true, deposit: true },
    plans: [
      {
        id: "plan-sudr-2",
        name: "Deposit + 1 installment",
        deposit: 300000,
        installments: [
          { label: "Installment 1", amount: 690000, dueDate: "2027-03-01" },
        ],
      },
    ],
    lateFee: {
      kind: "growing",
      initial: 10000,
      amount: 5000,
      per: "day",
      graceDays: 2,
      cap: 50000,
    },
    itinerary: [
      {
        day: 1,
        title: "Arrive in Ras Sudr",
        description: "Check in and beach afternoon.",
        meals: ["lunch", "dinner"],
        overnight: "Beach resort",
      },
      {
        day: 2,
        title: "Kitesurf day",
        description: "Lessons for every level, beach party at night.",
        meals: ["breakfast", "lunch", "dinner"],
        overnight: "Beach resort",
      },
      {
        day: 3,
        title: "Sunrise hike and home",
        description: "Early hike, breakfast and the drive back.",
        meals: ["breakfast"],
        overnight: null,
      },
    ],
    roomWithFriend: {
      enabled: true,
      opensAt: "2027-02-01T10:00:00+02:00",
      closesAt: "2027-04-10T23:59:00+02:00",
      peerLimit: 1,
      closedByAdmin: false,
    },
    documents: { required: true, deadline: "2027-04-01T23:59:00+02:00" },
  },
  {
    ...baseTrip,
    id: "trip-galala-2027",
    slug: "galala-weekend",
    name: "Galala Weekend",
    destination: galala,
    coverImage: {
      src: "/images/trips/galala-weekend.jpg",
      alt: "Group photo at the Galala lookout",
    },
    summary: "Mountain air, cable car and a city-by-the-sea weekend.",
    startDate: "2027-01-08",
    endDate: "2027-01-09",
    visibility: "public",
    school: null,
    bookingState: "closed",
    price: 780000,
    priceUnit: "per_person",
    bookingDeadline: "2026-12-15T23:59:00+02:00",
    seats: { soldOut: false, showSpotsLeft: false, left: null },
    paymentOptions: { payInFull: true, deposit: false },
    plans: [],
    itinerary: [],
  },
  {
    ...baseTrip,
    id: "trip-yacht-2027",
    slug: "sokhna-yacht-weekend",
    name: "Sokhna Yacht Weekend",
    destination: sokhna,
    coverImage: {
      src: "/images/trips/sokhna-yacht-weekend.jpg",
      alt: "Students diving off a yacht",
    },
    summary: "A private yacht day plus a night at the resort.",
    startDate: "2027-04-02",
    endDate: "2027-04-04",
    visibility: "public",
    school: null,
    bookingState: "sold_out",
    price: 1180000,
    priceUnit: "per_person",
    bookingDeadline: "2027-03-20T23:59:00+02:00",
    seats: { soldOut: true, showSpotsLeft: false, left: 0 },
    paymentOptions: { payInFull: true, deposit: true },
    plans: [],
    itinerary: [],
  },
  {
    ...baseTrip,
    id: "trip-galala-lookout-2027",
    slug: "galala-lookout",
    name: "Galala Lookout",
    destination: galala,
    coverImage: {
      src: "/images/trips/galala-lookout.jpg",
      alt: "Students at the Galala lookout",
    },
    summary: "The mountain road, the view and a long lunch.",
    startDate: "2027-01-28",
    endDate: "2027-01-28",
    visibility: "public",
    school: null,
    bookingState: "closing_soon",
    price: 220000,
    priceUnit: "per_person",
    bookingDeadline: "2027-01-21T23:59:00+02:00",
    seats: { soldOut: false, showSpotsLeft: true, left: 9 },
    paymentOptions: { payInFull: true, deposit: false },
    plans: [],
    itinerary: [
      {
        day: 1,
        title: "Galala and back",
        description:
          "Morning drive up the mountain road, the lookout, lunch and home by sunset.",
        meals: ["lunch"],
        overnight: null,
      },
    ],
  },
  {
    ...baseTrip,
    id: "trip-sokhna-watersports-2027",
    slug: "sokhna-watersports",
    name: "Sokhna Watersports",
    destination: sokhna,
    coverImage: {
      src: "/images/trips/sokhna-watersports.jpg",
      alt: "Two students on a jet ski at Ain Sokhna",
    },
    summary: "Jet skis and a parasail run over the Red Sea.",
    startDate: "2027-02-19",
    endDate: "2027-02-19",
    visibility: "public",
    school: null,
    bookingState: "closing_soon",
    price: 310000,
    priceUnit: "per_person",
    bookingDeadline: "2027-02-12T23:59:00+02:00",
    seats: { soldOut: false, showSpotsLeft: false, left: null },
    paymentOptions: { payInFull: true, deposit: false },
    plans: [],
    itinerary: [
      {
        day: 1,
        title: "Sea day",
        description: "Jet skis, a parasail run and lunch on the beach.",
        meals: ["lunch"],
        overnight: null,
      },
    ],
  },
];

export function toSummary(trip: Trip): TripSummary {
  return {
    id: trip.id,
    slug: trip.slug,
    name: trip.name,
    destination: trip.destination,
    coverImage: trip.coverImage,
    startDate: trip.startDate,
    endDate: trip.endDate,
    visibility: trip.visibility,
    school: trip.school,
    bookingState: trip.bookingState,
    price: trip.price,
    priceUnit: trip.priceUnit,
    bookingDeadline: trip.bookingDeadline,
    seats: trip.seats,
  };
}
