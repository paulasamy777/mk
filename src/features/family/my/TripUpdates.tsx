import { Card } from "@/components/ui/Card";
import { formatCairoDateTime } from "@/lib/format";
import type { TripUpdate } from "@/types";

/**
 * Updates the team posts for the trip (WEB-37), newest first. Safe-arrival messages (WEB-75, OFF-03:
 * arrived / leaving / custom) belong here too once the API returns them for a booking.
 */
export function TripUpdates({ updates }: { updates: TripUpdate[] }) {
  if (updates.length === 0) return null;
  const sorted = [...updates].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-2xl">Updates</h2>
      <ol className="flex flex-col divide-y divide-line">
        {sorted.map((update) => (
          <li key={update.id} className="py-3 first:pt-0 last:pb-0">
            <p className="text-sm text-muted">{formatCairoDateTime(update.postedAt)}</p>
            <p className="mt-1 font-semibold break-words">{update.title}</p>
            <p className="mt-1 text-sm break-words text-muted">{update.body}</p>
          </li>
        ))}
      </ol>
    </Card>
  );
}
