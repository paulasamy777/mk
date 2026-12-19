import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev A. WEB-30..37
interface Props {
  params: Promise<{ slug: string }>;
}

export const metadata: Metadata = { title: "Trip" };

export default async function TripPage({ params }: Props) {
  const { slug } = await params;
  return (
    <RouteStub
      title="Trip"
      owner="Dev A"
      route="/trips/[slug]"
      srs="WEB-30..37"
      designs={["03-Trip-Page.jpg"]}
      params={{ slug }}
    />
  );
}
