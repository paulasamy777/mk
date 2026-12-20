import type { Metadata } from "next";
import { safeNext } from "@/features/family/auth/returnTo";
import { SignUpForm } from "@/features/family/auth/SignUpForm";

// Owner: Dev B. WEB-40
export const metadata: Metadata = { title: "Create your account" };

interface Props {
  searchParams: Promise<{ next?: string | string[] }>;
}

export default async function SignUpPage({ searchParams }: Props) {
  const { next } = await searchParams;
  return <SignUpForm next={safeNext(next)} />;
}
