"use client";

import { EyeOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

/**
 * WEB-75 private trip album. SEAM: the API has no album endpoint or type yet (SRS 7.2 lists none), so
 * nothing renders this today. When it exists: pass photos with short-lived signed URLs and re-fetch
 * them when one fails to load (an expired link answers 403).
 */
export interface AlbumPhoto {
  id: string;
  /** Short-lived signed URL (ENG-04). */
  url: string;
  alt: string;
  /** false when someone in the photo has no photo consent: shown blurred (OFF-05). */
  consent: boolean;
}

export function TripAlbum({ photos, onExpired }: { photos: AlbumPhoto[]; onExpired: () => void }) {
  const [failed, setFailed] = useState(false);
  if (photos.length === 0) return null;
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {photos.map((photo) => (
        <li key={photo.id} className="relative aspect-square overflow-hidden rounded-xl bg-surface-2">
          {/* Signed, expiring URLs can't go through the image optimizer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt={photo.consent ? photo.alt : "Photo hidden for privacy"}
            loading="lazy"
            onError={() => {
              if (!failed) {
                setFailed(true);
                onExpired();
              }
            }}
            className={cn("size-full object-cover", !photo.consent && "scale-110 blur-xl")}
          />
          {!photo.consent ? (
            <span className="absolute inset-0 flex items-center justify-center text-text" aria-hidden="true">
              <EyeOff className="size-6" />
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
