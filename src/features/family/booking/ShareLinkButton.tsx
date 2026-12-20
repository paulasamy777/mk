"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

/**
 * WEB-72 "Share with guardian": opens the phone's share sheet when there is one,
 * otherwise copies the link. `path` is a site path such as /sign/<token>.
 */
export function ShareLinkButton({ path, label = "Share with guardian" }: { path: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ url, title: "Permission slip" });
        return;
      } catch {
        // Cancelled or not allowed: fall back to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => void share()}
      iconLeft={
        copied ? <Check aria-hidden="true" className="size-4" /> : <Share2 aria-hidden="true" className="size-4" />
      }
    >
      <span aria-live="polite">{copied ? "Link copied" : label}</span>
    </Button>
  );
}
