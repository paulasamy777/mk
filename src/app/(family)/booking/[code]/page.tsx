import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";
import { RequireAuth } from "@/features/family/auth/RequireAuth";

// Owner: Dev B. WEB-60, WEB-61
interface Props {
  params: Promise<{ code: string }>;
}

export const metadata: Metadata = { title: "Booking confirmed" };

export default async function BookingconfirmedPage({ params }: Props) {
  const { code } = await params;
  return (
    <RequireAuth>
      <RouteStub
        title="Booking confirmed"
        owner="Dev B"
        route="/booking/[code]"
        srs="WEB-60, WEB-61"
        designs={["12-Confirmation-Boarding-Pass.jpg"]}
        params={{ code }}
      />
    </RequireAuth>
  );
}
