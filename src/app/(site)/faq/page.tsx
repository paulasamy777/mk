import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev A. WEB-111, WEB-112
export const metadata: Metadata = { title: "FAQ" };

export default function FAQPage() {
  return (
    <RouteStub
      title="FAQ"
      owner="Dev A"
      route="/faq"
      srs="WEB-111, WEB-112"
      designs={[]}
    />
  );
}
