import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev B. WEB-70..76
export const metadata: Metadata = { title: "My trips" };

export default function MytripsPage() {
  return (
    <RouteStub
      title="My trips"
      owner="Dev B"
      route="/my"
      srs="WEB-70..76"
      designs={["13-My-Trips-Manage-Booking.jpg"]}
    />
  );
}
