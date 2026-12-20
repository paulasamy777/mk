import { Check, Hourglass } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatCairoDate } from "@/lib/format";
import type { Booking } from "@/types";
import { ShareLinkButton } from "../booking/ShareLinkButton";

/** WEB-72: signed slip, permission status and "Share with guardian" while pending. */
export function SlipCard({ booking }: { booking: Booking }) {
  const { permission } = booking;
  if (permission.status === "not_required") return null;
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl">Permission slip</h2>
        {permission.status === "signed" ? (
          <Badge tone="success">
            <Check aria-hidden="true" className="size-3" />
            Signed
          </Badge>
        ) : permission.status === "awaiting_guardian" ? (
          <Badge tone="yellow">
            <Hourglass aria-hidden="true" className="size-3" />
            Awaiting guardian
          </Badge>
        ) : (
          <Badge tone="error">Awaiting your signature</Badge>
        )}
      </div>
      {permission.signedByName ? (
        <p className="text-sm">
          Signed by <span className="font-semibold">{permission.signedByName}</span>
          {permission.signedAt ? ` on ${formatCairoDate(permission.signedAt)}` : ""}.
        </p>
      ) : (
        <p className="text-sm text-muted">Not signed yet.</p>
      )}
      {permission.guardian ? (
        <p className="text-sm">
          {permission.guardian.signedAt ? (
            <>
              Guardian <span className="font-semibold">{permission.guardian.name}</span> signed on{" "}
              {formatCairoDate(permission.guardian.signedAt)}.
            </>
          ) : (
            <>
              Waiting for <span className="font-semibold">{permission.guardian.name}</span> to sign. You can pay once
              they do.
            </>
          )}
        </p>
      ) : null}
      {permission.status === "awaiting_guardian" && permission.guardianShareUrl ? (
        <div>
          <ShareLinkButton path={permission.guardianShareUrl} />
        </div>
      ) : null}
    </Card>
  );
}
