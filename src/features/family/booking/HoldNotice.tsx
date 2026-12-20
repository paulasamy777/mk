"use client";

import { Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatCairoDateTime } from "@/lib/format";
import type { IsoDateTime } from "@/types";
import { FormAlert } from "../forms/FormAlert";
import { useNow } from "./useNow";

export function isHoldExpired(holdExpiresAt: IsoDateTime | null, now: number | null): boolean {
  return holdExpiresAt !== null && now !== null && new Date(holdExpiresAt).getTime() <= now;
}

/**
 * WEB-57 / PAY-06: the seat is held while the family pays. Shows the hold end in Cairo time,
 * and once it has passed, says the seat was released and offers to start again.
 */
export function HoldNotice({
  holdExpiresAt,
  onStartAgain,
}: {
  holdExpiresAt: IsoDateTime | null;
  onStartAgain: () => void;
}) {
  const now = useNow();
  if (!holdExpiresAt) return null;
  if (isHoldExpired(holdExpiresAt, now)) {
    return (
      <FormAlert>
        <p>Your seat hold ran out, so the seat was released.</p>
        <Button variant="outline" size="sm" className="mt-3" onClick={onStartAgain}>
          Start again
        </Button>
      </FormAlert>
    );
  }
  return (
    <p className="flex items-start gap-2 rounded-xl border border-line bg-surface-1 px-4 py-3 text-sm">
      <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-yellow" />
      <span>
        Your seat is held until <span className="font-semibold">{formatCairoDateTime(holdExpiresAt)}</span> (Cairo
        time).
      </span>
    </p>
  );
}
