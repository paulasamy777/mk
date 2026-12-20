import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RouteStub } from "@/components/layout/RouteStub";
import { RequireAuth } from "@/features/family/auth/RequireAuth";

// Owner: Dev B. PAY-08, PAY-09. Paymob browser return lands here; the webhook is the source of truth.
const PAY_STATUSES = ["success", "failed", "pending"] as const;
type PayReturnStatus = (typeof PAY_STATUSES)[number];

function isPayReturnStatus(value: string): value is PayReturnStatus {
  return (PAY_STATUSES as readonly string[]).includes(value);
}

interface Props {
  params: Promise<{ status: string }>;
}

export const metadata: Metadata = { title: "Payment" };

export default async function PayReturnPage({ params }: Props) {
  const { status } = await params;
  if (!isPayReturnStatus(status)) notFound();
  return (
    <RequireAuth>
      <RouteStub
        title="Payment"
        owner="Dev B"
        route="/pay/[status]"
        srs="PAY-08, PAY-09"
        designs={["10-Payment-Return-Failed.jpg", "11-Payment-Return-Pending.jpg"]}
        params={{ status }}
      />
    </RequireAuth>
  );
}
