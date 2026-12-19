import type {
  Account,
  Booking,
  DocumentStatus,
  DocumentUpload,
  RoomFriend,
  RoomMatch,
  RoomMatchState,
  Traveller,
} from "@/types";

export const mockAccount: Account = {
  id: "acc-1",
  firstName: "Nour",
  lastName: "Hassan",
  email: "nour@example.com",
  phone: "01000000001",
  instagram: null,
  gender: "female",
  emailConfirmed: true,
};

const traveller = (overrides: Partial<Traveller> = {}): Traveller => ({
  id: "trv-1",
  fullName: "Nour Ahmed Hassan",
  dateOfBirth: "2009-05-14",
  gender: "female",
  nationality: "Egyptian",
  idType: "national_id",
  idNumber: "30905140100000",
  email: "nour@example.com",
  school: { id: "sch-riverside", name: "Riverside International School" },
  grade: "Grade 12",
  health: { dietary: "None", medical: "None", specialRequests: "" },
  emergencyContact: { name: "Ahmed Hassan", mobile: "01000000002" },
  ...overrides,
});

const friends: RoomFriend[] = [
  { travellerId: "trv-21", fullName: "Salma Youssef", school: "Riverside International School" },
  { travellerId: "trv-22", fullName: "Mariam Adel", school: "Riverside International School" },
  { travellerId: "trv-23", fullName: "Farida Samir", school: "Riverside International School" },
];

const roomWindow = {
  opensAt: "2027-01-10T10:00:00+02:00",
  closesAt: "2027-03-01T23:59:00+02:00",
  peerLimit: 1,
};

/** WEB-80: one ready-made RoomMatch per state, for building and testing each screen (14..19). */
export const MOCK_ROOM_SCENARIOS: Record<RoomMatchState, RoomMatch> = {
  not_open: { ...roomWindow, state: "not_open", pickedFriend: null, matchedWith: null, candidates: [] },
  open: { ...roomWindow, state: "open", pickedFriend: null, matchedWith: null, candidates: friends },
  pending: { ...roomWindow, state: "pending", pickedFriend: friends[0], matchedWith: null, candidates: [] },
  matched: {
    ...roomWindow,
    state: "matched",
    pickedFriend: friends[0],
    matchedWith: friends[0],
    candidates: [],
  },
  declined: {
    ...roomWindow,
    state: "declined",
    pickedFriend: friends[0],
    matchedWith: null,
    candidates: friends.slice(1),
  },
  closed: { ...roomWindow, state: "closed", pickedFriend: null, matchedWith: null, candidates: [] },
};

const docBase = {
  bookingId: "bkg-10421",
  travellerId: "trv-1",
  deadline: "2027-02-25T23:59:00+02:00",
} as const;

const sampleFile = (side: "front" | "back") => ({
  previewUrl: `/images/0${side === "front" ? 1 : 2}-Egyptian-ID-Sample-${side === "front" ? "Front" : "Back"}.jpg`,
  fileName: `id-${side}.jpg`,
  mimeType: "image/jpeg" as const,
  sizeBytes: 420_000,
});

/** WEB-93: one ready-made DocumentUpload per status (screens 20..24). */
export const MOCK_DOCUMENT_SCENARIOS: Record<DocumentStatus, DocumentUpload> = {
  missing: {
    ...docBase,
    id: "doc-missing",
    type: null,
    status: "missing",
    front: null,
    back: null,
    rejection: null,
    submittedAt: null,
  },
  submitted: {
    ...docBase,
    id: "doc-submitted",
    type: "national_id",
    status: "submitted",
    front: sampleFile("front"),
    back: sampleFile("back"),
    rejection: null,
    submittedAt: "2027-01-20T18:30:00+02:00",
  },
  approved: {
    ...docBase,
    id: "doc-approved",
    type: "national_id",
    status: "approved",
    front: sampleFile("front"),
    back: sampleFile("back"),
    rejection: null,
    submittedAt: "2027-01-20T18:30:00+02:00",
  },
  rejected: {
    ...docBase,
    id: "doc-rejected",
    type: "national_id",
    status: "rejected",
    front: sampleFile("front"),
    back: sampleFile("back"),
    rejection: { reason: "The back photo is blurry. Retake it in good light.", sides: ["back"] },
    submittedAt: "2027-01-20T18:30:00+02:00",
  },
};

/**
 * Bookings for the signed-in mock account:
 *  - TP-10421 Fayoum (school): deposit plan, 1 paid + 1 due + 1 upcoming installment, slip signed, ID rejected, room open
 *  - TP-10422 Sokhna Sea Days: paid in full, no documents, no room feature
 *  - TP-10423 Ras Sudr: held, awaiting guardian, overdue installment with late fee, ID missing, room not open
 */
export const mockBookings: Booking[] = [
  {
    id: "bkg-10421",
    number: 10421,
    code: "TP-10421",
    tripId: "trip-fayoum-2027",
    tripSlug: "fayoum-desert-escape",
    tripName: "Fayoum Desert Escape",
    departureAt: "2027-03-12T07:00:00+02:00",
    status: "confirmed",
    paymentOption: "deposit",
    planId: "plan-fayoum-3",
    travellers: [traveller()],
    addons: [],
    permission: {
      status: "signed",
      signedByName: "Nour Ahmed Hassan",
      signedAt: "2026-12-01T19:02:00+02:00",
      termsVersion: "2026-11",
      guardian: { name: "Ahmed Hassan", whatsapp: "01000000002", signedAt: "2026-12-01T20:15:00+02:00" },
      guardianShareUrl: null,
    },
    installments: [
      {
        id: "ins-1",
        sequence: 1,
        label: "Deposit",
        amount: 450000,
        dueDate: "2026-12-01",
        status: "paid",
        lateFee: 0,
        paidAt: "2026-12-01T20:20:00+02:00",
      },
      {
        id: "ins-2",
        sequence: 2,
        label: "Installment 1",
        amount: 500000,
        dueDate: "2027-01-15",
        status: "due",
        lateFee: 0,
        paidAt: null,
      },
      {
        id: "ins-3",
        sequence: 3,
        label: "Installment 2",
        amount: 500000,
        dueDate: "2027-02-15",
        status: "due",
        lateFee: 0,
        paidAt: null,
      },
    ],
    totals: { total: 1450000, discount: 0, paid: 450000, outstanding: 1000000 },
    holdExpiresAt: null,
    documents: [MOCK_DOCUMENT_SCENARIOS.rejected],
    room: MOCK_ROOM_SCENARIOS.open,
    boardingCode: "tripit:board:TP-10421",
    createdAt: "2026-12-01T19:00:00+02:00",
  },
  {
    id: "bkg-10422",
    number: 10422,
    code: "TP-10422",
    tripId: "trip-sokhna-days-2027",
    tripSlug: "sokhna-sea-days",
    tripName: "Sokhna Sea Days",
    departureAt: "2027-05-07T08:00:00+02:00",
    status: "confirmed",
    paymentOption: "full",
    planId: null,
    travellers: [traveller({ id: "trv-2", school: null, grade: null })],
    addons: [],
    permission: {
      status: "signed",
      signedByName: "Nour Ahmed Hassan",
      signedAt: "2026-12-05T11:00:00+02:00",
      termsVersion: "2026-11",
      guardian: null,
      guardianShareUrl: null,
    },
    installments: [
      {
        id: "ins-4",
        sequence: 1,
        label: "Full payment",
        amount: 610000,
        dueDate: "2026-12-05",
        status: "paid",
        lateFee: 0,
        paidAt: "2026-12-05T11:05:00+02:00",
      },
    ],
    totals: { total: 640000, discount: 30000, paid: 610000, outstanding: 0 },
    holdExpiresAt: null,
    documents: [],
    room: null,
    boardingCode: "tripit:board:TP-10422",
    createdAt: "2026-12-05T10:55:00+02:00",
  },
  {
    id: "bkg-10423",
    number: 10423,
    code: "TP-10423",
    tripId: "trip-ras-sudr-2027",
    tripSlug: "ras-sudr-seniors",
    tripName: "Ras Sudr Seniors",
    departureAt: "2027-04-23T07:00:00+02:00",
    status: "held",
    paymentOption: "deposit",
    planId: "plan-sudr-2",
    travellers: [traveller({ id: "trv-3", school: null, grade: null })],
    addons: [],
    permission: {
      status: "awaiting_guardian",
      signedByName: "Nour Ahmed Hassan",
      signedAt: "2026-12-18T21:00:00+02:00",
      termsVersion: "2026-11",
      guardian: { name: "Ahmed Hassan", whatsapp: "01000000002", signedAt: null },
      guardianShareUrl: "/sign/demo-token",
    },
    installments: [
      {
        id: "ins-5",
        sequence: 1,
        label: "Deposit",
        amount: 300000,
        dueDate: "2026-12-15",
        status: "overdue",
        lateFee: 15000,
        paidAt: null,
      },
      {
        id: "ins-6",
        sequence: 2,
        label: "Installment 1",
        amount: 690000,
        dueDate: "2027-03-01",
        status: "due",
        lateFee: 0,
        paidAt: null,
      },
    ],
    totals: { total: 990000, discount: 0, paid: 0, outstanding: 990000 },
    holdExpiresAt: "2026-12-20T21:00:00+02:00",
    documents: [{ ...MOCK_DOCUMENT_SCENARIOS.missing, bookingId: "bkg-10423", travellerId: "trv-3" }],
    room: MOCK_ROOM_SCENARIOS.not_open,
    boardingCode: "tripit:board:TP-10423",
    createdAt: "2026-12-18T20:55:00+02:00",
  },
];
