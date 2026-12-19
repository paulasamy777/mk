/**
 * Shared primitives. Mirrors SRS section 7: money is integer piastres,
 * timestamps are ISO 8601 strings (timestamptz) displayed in Africa/Cairo.
 */

/** Integer amount in piastres (1 EGP = 100 piastres). Never a float, never includes the card fee. */
export type Piastres = number;

/** ISO 8601 date-time with offset, for example "2027-03-12T07:00:00+02:00". */
export type IsoDateTime = string;

/** ISO 8601 calendar date, for example "2027-03-12". */
export type IsoDate = string;

export type Gender = "male" | "female";

export interface ImageRef {
  /** Path under /public or an absolute URL. null until real TripIt photos are supplied. */
  src: string | null;
  alt: string;
}

/** SRS 7.3 error format. Show `message` to the user, map `fields` to inline errors, never show `code`. */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
}
