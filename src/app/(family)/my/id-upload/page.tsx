import type { Metadata } from "next";
import { RequireAuth } from "@/features/family/auth/RequireAuth";
import { IdUpload } from "@/features/family/documents/IdUpload";

// Owner: Dev B. WEB-90..94
export const metadata: Metadata = { title: "ID or passport" };

interface Props {
  searchParams: Promise<{ booking?: string | string[]; traveller?: string | string[]; state?: string | string[] }>;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || null;

export default async function IdUploadPage({ searchParams }: Props) {
  const { booking, traveller, state } = await searchParams;
  return (
    <RequireAuth>
      <IdUpload bookingId={first(booking)} travellerId={first(traveller)} mockState={first(state)} />
    </RequireAuth>
  );
}
