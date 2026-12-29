import type { Metadata } from "next";
import { QuotePage } from "@/features/site/quote/QuotePage";

// DSH-32. Public on purpose: a school has no account, and the key in the link is the way in. Noindex via the layout.
export const metadata: Metadata = { title: "Your trip quote" };

interface Props {
  params: Promise<{ key: string }>;
}

export default async function SchoolQuotePage({ params }: Props) {
  const { key } = await params;
  return <QuotePage quoteKey={key} />;
}
