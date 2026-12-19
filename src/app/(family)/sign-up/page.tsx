import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev B. WEB-40
export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <RouteStub
      title="Sign up"
      owner="Dev B"
      route="/sign-up"
      srs="WEB-40"
      designs={[]}
    />
  );
}
