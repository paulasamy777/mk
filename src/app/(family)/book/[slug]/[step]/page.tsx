import { redirect } from "next/navigation";

// Owner: Dev B. The booking flow lives at /book/[slug] (WORK_SPLIT.md); its steps are not separate routes.
// Links such as /book/<slug>/who still work: they land on the same flow and keep ?code= (WEB-50).

interface Props {
  params: Promise<{ slug: string; step: string }>;
  searchParams: Promise<{ code?: string | string[] }>;
}

export default async function BookStepRedirect({ params, searchParams }: Props) {
  const { slug } = await params;
  const { code } = await searchParams;
  const schoolCode = (Array.isArray(code) ? code[0] : code)?.trim();
  const target = `/book/${encodeURIComponent(slug)}`;
  redirect(schoolCode ? `${target}?code=${encodeURIComponent(schoolCode)}` : target);
}
