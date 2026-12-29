import type { Metadata } from "next";
import { Profile } from "@/features/family/account/Profile";
import { RequireAuth } from "@/features/family/auth/RequireAuth";

// WEB-43
export const metadata: Metadata = { title: "Your profile" };

export default function AccountPage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}
