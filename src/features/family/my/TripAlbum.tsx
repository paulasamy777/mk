"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EyeOff } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { api, getErrorMessage, queryKeys } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { AlbumPhoto, Booking, TripMoments } from "@/types";
import { CheckCard } from "../forms/CheckCard";
import { FormAlert } from "../forms/FormAlert";

function Photo({ photo, fit }: { photo: AlbumPhoto; fit: string }) {
  return (
    // Signed, expiring URLs can't go through the image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.url}
      alt={photo.consent ? photo.alt : "Photo hidden for privacy"}
      loading="lazy"
      className={cn(fit, !photo.consent && "scale-110 blur-xl")}
    />
  );
}

/**
 * WEB-75: the private album, and the family's say about it. A photo is hidden from other families until
 * everyone in it agreed. The API sends a copy too small to recognise anyone, so the real one never gets here.
 */
export function TripAlbum({
  booking,
  moments,
}: {
  booking: Booking;
  moments: TripMoments;
}) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<AlbumPhoto | null>(null);
  // The tick moves at once, and goes back when it could not be saved.
  const [agrees, setAgrees] = useState(moments.photoConsent);
  const consent = useMutation({
    mutationFn: (value: boolean) => api.me.setPhotoConsent(booking.id, value),
    onSuccess: (saved) =>
      queryClient.setQueryData(queryKeys.me.moments(booking.id), saved),
    onError: () => setAgrees(moments.photoConsent),
  });
  const name = booking.travellers[0]?.fullName ?? "this traveller";

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-2xl">Trip album</h2>
      {moments.photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {moments.photos.map((photo) => (
            <li
              key={photo.id}
              className="relative aspect-square overflow-hidden rounded-xl bg-surface-2"
            >
              {photo.consent ? (
                <button
                  type="button"
                  onClick={() => setOpen(photo)}
                  className="block size-full"
                >
                  <Photo photo={photo} fit="size-full object-cover" />
                </button>
              ) : (
                <>
                  <Photo photo={photo} fit="size-full object-cover" />
                  <EyeOff
                    aria-hidden="true"
                    className="absolute inset-0 m-auto size-6 text-text"
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          Photos from the trip show up here. Only families on this trip see
          them.
        </p>
      )}
      {booking.canManage ? (
        <>
          <CheckCard
            name="photoConsent"
            checked={agrees}
            onChange={(value) => {
              setAgrees(value);
              consent.mutate(value);
            }}
            label={
              <>
                <span className="block">
                  Other families on this trip can see photos of {name}
                </span>
                <span className="block text-sm text-muted">
                  When this is off, those photos are blurred for them.
                </span>
              </>
            }
          />
          {consent.isError ? (
            <FormAlert>{getErrorMessage(consent.error)}</FormAlert>
          ) : null}
        </>
      ) : null}
      <Modal
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open?.alt ?? ""}
      >
        {open ? (
          <Photo
            photo={open}
            fit="max-h-[70dvh] w-full rounded-xl object-contain"
          />
        ) : null}
      </Modal>
    </Card>
  );
}
