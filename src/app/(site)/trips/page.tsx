import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev A. WEB-20..26
export const metadata: Metadata = { title: "Trips" };

export default function TripsPage() {
  return (
    <RouteStub
      title="Trips"
      owner="Dev A"
      route="/trips"
      srs="WEB-20..26"
      designs={["02-Trips-Catalog.jpg"]}
    />
  );
}
