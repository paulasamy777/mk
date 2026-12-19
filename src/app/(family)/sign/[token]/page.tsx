import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev B. WEB-120, WEB-121
interface Props {
  params: Promise<{ token: string }>;
}

export const metadata: Metadata = { title: "Guardian permission" };

export default async function GuardianpermissionPage({ params }: Props) {
  const { token } = await params;
  return (
    <RouteStub
      title="Guardian permission"
      owner="Dev B"
      route="/sign/[token]"
      srs="WEB-120, WEB-121"
      designs={[]}
      params={{ token }}
    />
  );
}
