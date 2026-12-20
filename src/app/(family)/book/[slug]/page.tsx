import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";
import { RequireAuth } from "@/features/family/auth/RequireAuth";

// Owner: Dev B. WEB-50..57, PAY-01..06
interface Props {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = { title: "Book" };

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  return (
    <RequireAuth>
      <RouteStub
        title="Book"
        owner="Dev B"
        route="/book/[slug]"
        srs="WEB-50..57, PAY-01..06"
        designs={["04-Booking-Step1-Who-Is-Going.jpg", "05-Booking-Step2-Health-and-Emergency-Contact.jpg", "06-Booking-Step3-Permission-Slip.jpg", "07-Booking-Step3-Slip-Signed.jpg", "08-Booking-Step4-Review-and-Pay.jpg", "09-Paymob-Handoff.jpg"]}
        params={{ slug }}
      />
    </RequireAuth>
  );
}
