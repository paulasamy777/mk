import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev A. WEB-10..14
export const metadata: Metadata = { title: "Home" };

export default function HomePage() {
  return (
    <RouteStub
      title="Home"
      owner="Dev A"
      route="/"
      srs="WEB-10..14"
      designs={["01-Home.jpg"]}
    />
  );
}
