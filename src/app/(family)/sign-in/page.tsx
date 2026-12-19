import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev B. WEB-41, WEB-44
export const metadata: Metadata = { title: "Sign in" };

export default function SigninPage() {
  return (
    <RouteStub
      title="Sign in"
      owner="Dev B"
      route="/sign-in"
      srs="WEB-41, WEB-44"
      designs={[]}
    />
  );
}
