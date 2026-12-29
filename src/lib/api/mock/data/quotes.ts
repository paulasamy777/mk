import type { Quote } from "@/types";

/** `demo-quote` waits for an answer. Answers stay for this mock session. */
export const mockQuotes: Record<string, Quote> = {
  "demo-quote": {
    schoolName: "Riverside International School",
    contactName: "Rania Fouad",
    destination: "Fayoum",
    version: 1,
    status: "sent",
    pricePerStudent: 1_390_000,
    students: 60,
    freeTeacherSeats: 6,
    total: 83_400_000,
    validUntil: "2099-03-12",
    isOver: false,
    installments: [
      { label: "Deposit", dueDate: null, amount: 460_000 },
      { label: "Installment 2", dueDate: "2027-01-28", amount: 460_000 },
      { label: "Installment 3", dueDate: "2027-02-27", amount: 470_000 },
    ],
    extras: [{ name: "Quad biking", price: 65_000 }],
    days: [
      {
        title: "Drive to Fayoum",
        stops: ["School gate, New Cairo", "Lunch by the lake", "Sunset walk"],
        meals: ["lunch", "dinner"],
        overnight: "Lake Camp",
      },
      {
        title: "Wadi El Rayan and the drive home",
        stops: ["Waterfalls", "Lunch"],
        meals: ["breakfast", "lunch"],
        overnight: null,
      },
    ],
    schoolNote: null,
  },
};
