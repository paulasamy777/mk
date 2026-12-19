import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev A. WEB-110, WEB-112
export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <RouteStub
      title="Contact"
      owner="Dev A"
      route="/contact"
      srs="WEB-110, WEB-112"
      designs={[]}
    />
  );
}
