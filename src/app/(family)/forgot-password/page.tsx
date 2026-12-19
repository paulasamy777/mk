import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";

// Owner: Dev B. WEB-42
export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotpasswordPage() {
  return (
    <RouteStub
      title="Forgot password"
      owner="Dev B"
      route="/forgot-password"
      srs="WEB-42"
      designs={[]}
    />
  );
}
