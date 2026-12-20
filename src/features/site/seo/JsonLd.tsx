/**
 * Renders schema.org data as <script type="application/ld+json">.
 * `<` is escaped so text from the API can never close the script tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | null }) {
  if (!data) return null;
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
