import type { Metadata } from "next";
import { RequireAuth } from "@/features/family/auth/RequireAuth";
import { PaymentReturn } from "@/features/family/payment/PaymentReturn";

// Owner: Dev B. PAY-08, PAY-09. The [status] segment is only for readable URLs: the page always asks the API.
export const metadata: Metadata = { title: "Payment" };

interface Props {
  searchParams: Promise<{ payment?: string | string[] }>;
}

export default async function PayReturnPage({ searchParams }: Props) {
  const { payment } = await searchParams;
  const paymentId = (Array.isArray(payment) ? payment[0] : payment)?.trim() || null;
  return (
    <RequireAuth>
      <PaymentReturn paymentId={paymentId} />
    </RequireAuth>
  );
}
