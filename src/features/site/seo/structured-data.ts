import { siteConfig } from "@/config/site";
import type { FaqEntry, Piastres, SiteContent, Trip, TripBookingState } from "@/types";
import { displayState } from "../trip/states";
import { absoluteUrl, safeAbsoluteUrl } from "./metadata";

/**
 * schema.org structured data for the public pages (SRS WEB-04).
 * Plain objects; <JsonLd> turns them into a script tag.
 */

type JsonLdObject = Record<string, unknown>;

/** Integer piastres to a schema.org price string, e.g. 1450000 → "14500.00". No floats. */
export function piastresToPrice(amount: Piastres): string {
  const pounds = Math.trunc(amount / 100);
  const piastres = Math.abs(amount % 100);
  return `${pounds}.${String(piastres).padStart(2, "0")}`;
}

const AVAILABILITY: Record<TripBookingState, string> = {
  open: "https://schema.org/InStock",
  closing_soon: "https://schema.org/LimitedAvailability",
  sold_out: "https://schema.org/SoldOut",
  closed: "https://schema.org/Discontinued",
};

/** Home page: who we are, and where to reach us. */
export function organizationJsonLd(site: SiteContent | null): JsonLdObject {
  const sameAs = [site?.social.instagram, site?.social.tiktok].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    name: siteConfig.name,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/images/06-TripIt-Logo.png"),
    areaServed: { "@type": "Country", name: "Egypt" },
    ...(site?.email && { email: site.email }),
    ...(site?.phone && { telephone: site.phone }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}

/**
 * Trip page. The offer is the face price only: families never see a card fee (PAY-01).
 * Availability follows what the page shows, so search never says "sold out" while seats remain.
 */
export function tripJsonLd(trip: Trip): JsonLdObject {
  const url = absoluteUrl(`/trips/${trip.slug}`);
  const image = safeAbsoluteUrl(trip.coverImage.src);
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: trip.name,
    description: trip.summary,
    url,
    ...(image && { image }),
    touristType: trip.priceUnit === "per_student" ? "Students" : "Families",
    provider: { "@type": "TravelAgency", name: siteConfig.name, url: absoluteUrl("/") },
    itinerary: {
      "@type": "ItemList",
      numberOfItems: trip.itinerary.length,
      itemListElement: trip.itinerary.map((day, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: day.title,
      })),
    },
    offers: {
      "@type": "Offer",
      price: piastresToPrice(trip.price),
      priceCurrency: "EGP",
      availability: AVAILABILITY[displayState(trip)],
      validThrough: trip.bookingDeadline,
      url,
    },
    subjectOf: {
      "@type": "Event",
      name: trip.name,
      startDate: trip.startDate,
      endDate: trip.endDate,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: trip.destination.name },
    },
  };
}

/** FAQ page: every question from every tab. */
export function faqJsonLd(faq: Record<string, FaqEntry[]>): JsonLdObject | null {
  const entries = Object.values(faq).flat();
  if (entries.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };
}
