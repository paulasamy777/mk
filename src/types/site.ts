import type { ImageRef } from "./common";
import type { Destination, SchoolRef } from "./trip";

export type FaqTab = "parents" | "schools" | "students";

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface HomeStat {
  label: string;
  value: string;
}

export interface Film {
  id: string;
  title: string;
  thumbnail: ImageRef;
  url: string;
}

/** GET /site (SRS 7.2, WEB-12, WEB-110, WEB-111). Editable in Dashboard → Content. */
export interface SiteContent {
  contactLine: string;
  /** Online-status line on Contact (WEB-110). */
  online: boolean;
  whatsappUrl: string | null;
  email: string | null;
  phone: string | null;
  social: { instagram: string | null; tiktok: string | null };
  homeStats: HomeStat[];
  partnerSchools: SchoolRef[];
  destinations: Destination[];
  gallery: ImageRef[];
  films: Film[];
  faq: Record<FaqTab, FaqEntry[]>;
  /** WEB-61: wallet buttons render only when the API reports passes are configured. */
  wallet: { apple: boolean; google: boolean };
}
