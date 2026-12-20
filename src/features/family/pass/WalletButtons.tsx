"use client";

import { useQuery } from "@tanstack/react-query";
import { Wallet } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { features } from "@/config/features";
import { api, queryKeys } from "@/lib/api";
import { env } from "@/lib/env";

/**
 * WEB-61 / OP-03: Apple and Google Wallet buttons render only when the feature flag is on AND GET /site
 * reports the pass as configured. Off by default: nothing is rendered and /site is not even asked.
 */
export function WalletButtons({ bookingId }: { bookingId: string }) {
  const site = useQuery({ queryKey: queryKeys.site, queryFn: api.site.get, enabled: features.walletPasses });
  if (!features.walletPasses || !site.data) return null;
  // An older /site without `wallet` just means "not configured".
  const apple = site.data.wallet?.apple ?? false;
  const google = site.data.wallet?.google ?? false;
  if (!apple && !google) return null;
  const base = `${env.apiUrl}/me/trips/${encodeURIComponent(bookingId)}/wallet`;
  return (
    <div className="flex flex-wrap gap-3">
      {apple ? (
        <a href={`${base}/apple`} className={buttonClasses("outline", "md")}>
          <Wallet aria-hidden="true" className="size-5" />
          Add to Apple Wallet
        </a>
      ) : null}
      {google ? (
        <a href={`${base}/google`} className={buttonClasses("outline", "md")}>
          <Wallet aria-hidden="true" className="size-5" />
          Add to Google Wallet
        </a>
      ) : null}
    </div>
  );
}
