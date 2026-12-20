"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import Image from "next/image";
import { formatEgpFromPiastres } from "@/lib/format";
import type { Handoff } from "./usePayment";

/** PAY-07, design 09: shown while the browser goes to Paymob's hosted checkout. */
export function PaymobHandoff({ handoff, onLeave }: { handoff: Handoff; onLeave?: () => void }) {
  const reduceMotion = useReducedMotion();
  const onLeaveRef = useRef(onLeave);

  useEffect(() => {
    onLeaveRef.current = onLeave;
  }, [onLeave]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      onLeaveRef.current?.();
      window.location.assign(handoff.redirectUrl);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [handoff.redirectUrl]);

  return (
    <section className="container-page flex flex-1 justify-center py-16 sm:py-24" aria-live="polite">
      <div className="flex w-full max-w-md min-w-0 flex-col items-center text-center">
        <div className="flex items-center gap-3" aria-hidden="true">
          <Image src="/images/06-TripIt-Logo.png" alt="" width={503} height={536} className="h-10 w-auto" />
          <span className="flex gap-1">
            <span className="size-1.5 rounded-full bg-muted" />
            <span className="size-1.5 rounded-full bg-yellow" />
            <span className="size-1.5 rounded-full bg-muted" />
          </span>
          <span className="rounded-xl bg-text px-3 py-2 font-semibold text-ink">Paymob</span>
        </div>
        <h1 className="mt-6 text-4xl sm:text-5xl">Taking you to Paymob</h1>
        <p className="mt-3 text-muted">
          You&apos;re paying <span className="font-semibold text-text">{formatEgpFromPiastres(handoff.amount)}</span>{" "}
          for {handoff.tripName}.
        </p>
        <div
          className="mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-surface-2"
          role="progressbar"
          aria-label="Opening Paymob"
        >
          <motion.div
            className="h-full rounded-full bg-yellow"
            initial={{ width: reduceMotion ? "60%" : "10%" }}
            animate={{ width: "90%" }}
            transition={{ duration: reduceMotion ? 0 : 1.2, ease: "easeOut" }}
          />
        </div>
        <dl className="mt-6 w-full rounded-card border border-line bg-surface-1 p-4 text-sm">
          <div className="flex justify-between gap-4 py-1">
            <dt className="text-muted">Booking</dt>
            <dd className="font-mono">{handoff.bookingCode}</dd>
          </div>
          <div className="flex justify-between gap-4 py-1">
            <dt className="text-muted">Your details and signed slip</dt>
            <dd className="text-success">Saved</dd>
          </div>
          <div className="flex justify-between gap-4 py-1">
            <dt className="text-muted">Seat</dt>
            <dd>Held while you pay</dd>
          </div>
        </dl>
        <p className="mt-6 text-sm text-muted">
          Not moving?{" "}
          <a href={handoff.redirectUrl} className="font-semibold text-yellow underline-offset-4 hover:underline">
            Open Paymob
          </a>
        </p>
      </div>
    </section>
  );
}
