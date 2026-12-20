import type { Metadata } from "next";
import { ForgotPasswordFlow } from "@/features/family/auth/ForgotPasswordFlow";
import { safeNext } from "@/features/family/auth/returnTo";

// Owner: Dev B. WEB-42
export const metadata: Metadata = { title: "Forgot password" };

interface Props {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function ForgotPasswordPage({ searchParams }: Props) {
  const { next } = await searchParams;
  return <ForgotPasswordFlow next={safeNext(next)} />;
}
