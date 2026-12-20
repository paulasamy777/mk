"use client";

import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatCairoDateTime } from "@/lib/format";
import type { IsoDateTime } from "@/types";
import { FormAlert } from "../forms/FormAlert";
import { useNow } from "./useNow";

export function isHoldExpired(holdExpiresAt: IsoDateTime | null, now: number | null): boolean {
  return holdExpiresAt !== null && now !== null && new Date(holdExpiresAt).getTime() <= now;
}

/**
 * True once the hold has run out. Besides the 30-second clock, a timer fires at the exact expiry,
 * so Pay can't stay enabled for up to half a minute after the seat was released.
 */
export function useHoldExpired(holdExpiresAt: IsoDateTime | null): boolean {
  const now = useNow();
  const [firedFor, setFiredFor] = useState<IsoDateTime | null>(null);
  useEffect(() => {
    if (!holdExpiresAt) return;
    const ms = Date.parse(holdExpiresAt) - Date.now();
    if (ms <= 0) return;
    const timer = window.setTimeout(() => setFiredFor(holdExpiresAt), Math.min(ms + 50, 2_147_000_000));
    return () => window.clearTimeout(timer);
  }, [holdExpiresAt]);
  return (holdExpiresAt !== null && firedFor === holdExpiresAt) || isHoldExpired(holdExpiresAt, now);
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
  const expired = useHoldExpired(holdExpiresAt);
  if (!holdExpiresAt) return null;
  if (expired) {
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
