import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";
import { RequireAuth } from "@/features/family/auth/RequireAuth";

// Owner: Dev B. WEB-90..94
export const metadata: Metadata = { title: "ID upload" };

export default function IDuploadPage() {
  return (
    <RequireAuth>
      <RouteStub
        title="ID upload"
        owner="Dev B"
        route="/my/id-upload"
        srs="WEB-90..94"
        designs={["20-ID-Upload-Choose-Document.jpg", "21-ID-Upload-Front.jpg", "22-ID-Upload-Check-and-Send.jpg", "23-ID-Upload-Submitted.jpg", "24-ID-Upload-Rejected-Retake.jpg"]}
      />
    </RequireAuth>
  );
}
