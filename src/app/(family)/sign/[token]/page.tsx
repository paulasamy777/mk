import type { Metadata } from "next";
import { GuardianSign } from "@/features/family/sign/GuardianSign";

// Owner: Dev B. WEB-120, WEB-121. Public on purpose: guardians have no account. Noindex via the (family) layout.
export const metadata: Metadata = { title: "Guardian permission" };

interface Props {
  params: Promise<{ token: string }>;
}

export default async function GuardianPermissionPage({ params }: Props) {
  const { token } = await params;
  return <GuardianSign token={token} />;
}
