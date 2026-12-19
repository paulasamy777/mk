import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev A. WEB-100..105
export const metadata: Metadata = { title: "Plan a trip" };

export default function PlanatripPage() {
  return (
    <RouteStub
      title="Plan a trip"
      owner="Dev A"
      route="/plan-a-trip"
      srs="WEB-100..105"
      designs={["25-Plan-a-Trip-Where-and-When.jpg", "26-Plan-a-Trip-Group-Size.jpg"]}
    />
  );
}
