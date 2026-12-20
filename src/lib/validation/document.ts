import { DOCUMENT_UPLOAD_LIMITS } from "@/types";

/** WEB-92: JPG, PNG or PDF up to 10 MB, checked in the browser before anything is sent. */
export function documentFileError(file: Pick<File, "type" | "size" | "name">): string | null {
  const accepted: readonly string[] = DOCUMENT_UPLOAD_LIMITS.acceptedMimeTypes;
  const byName = /\.(jpe?g|png|pdf)$/i.test(file.name);
  if (!accepted.includes(file.type) && !(file.type === "" && byName)) {
    return "Use a JPG, PNG or PDF file.";
  }
  if (file.size > DOCUMENT_UPLOAD_LIMITS.maxBytes) return "This file is over 10 MB. Use a smaller photo.";
  if (file.size === 0) return "This file is empty. Choose another one.";
  return null;
}

export const DOCUMENT_ACCEPT = ".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf";
