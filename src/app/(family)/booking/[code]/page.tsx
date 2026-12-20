import type { Metadata } from "next";
import { RequireAuth } from "@/features/family/auth/RequireAuth";
import { BoardingPass } from "@/features/family/pass/BoardingPass";

// Owner: Dev B. WEB-60, WEB-61
export const metadata: Metadata = { title: "Boarding pass" };

interface Props {
  params: Promise<{ code: string }>;
}

export default async function BookingPage({ params }: Props) {
  const { code } = await params;
  return (
    <RequireAuth>
      {/* Next.js has already decoded the segment. */}
      <BoardingPass code={code.toUpperCase()} />
    </RequireAuth>
  );
}
