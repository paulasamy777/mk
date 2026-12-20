import type { Metadata } from "next";
import { RequireAuth } from "@/features/family/auth/RequireAuth";
import { BookingFlow } from "@/features/family/booking/BookingFlow";

// Owner: Dev B. WEB-50..57, PAY-01..07
export const metadata: Metadata = { title: "Book a seat" };

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ code?: string | string[] }>;
}

export default async function BookPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { code } = await searchParams;
  const schoolCode = (Array.isArray(code) ? code[0] : code)?.trim().toUpperCase() || null;
  return (
    <RequireAuth>
      <BookingFlow slug={slug} schoolCode={schoolCode} />
    </RequireAuth>
  );
}
