import type { Metadata } from "next";
import { safeNext } from "@/features/family/auth/returnTo";
import { SignInForm } from "@/features/family/auth/SignInForm";

// Owner: Dev B. WEB-41, WEB-44
export const metadata: Metadata = { title: "Sign in" };

interface Props {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function SignInPage({ searchParams }: Props) {
  const { next } = await searchParams;
  return <SignInForm next={safeNext(next)} />;
}
