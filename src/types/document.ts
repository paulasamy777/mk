import type { IsoDateTime } from "./common";
import type { IdType } from "./traveller";

/** SRS WEB-93 */
export type DocumentStatus = "missing" | "submitted" | "approved" | "rejected";

export type DocumentSide = "front" | "back";

export interface DocumentSideFile {
  /** Short-lived signed URL (WEB-94). Never a permanent public link. */
  previewUrl: string | null;
  fileName: string | null;
  mimeType: "image/jpeg" | "image/png" | "application/pdf" | null;
  sizeBytes: number | null;
}

/** SRS WEB-90..94 */
export interface DocumentUpload {
  id: string;
  bookingId: string;
  travellerId: string;
  /** null while status is "missing" and the family has not chosen yet. */
  type: IdType | null;
  status: DocumentStatus;
  deadline: IsoDateTime | null;
  front: DocumentSideFile | null;
  /** Passports have no back side. */
  back: DocumentSideFile | null;
  rejection: { reason: string; sides: DocumentSide[] } | null;
  submittedAt: IsoDateTime | null;
}

/** WEB-92 upload limits, shared by UI validation and mock API. */
export const DOCUMENT_UPLOAD_LIMITS = {
  maxBytes: 10 * 1024 * 1024,
  acceptedMimeTypes: ["image/jpeg", "image/png", "application/pdf"] as const,
} as const;
