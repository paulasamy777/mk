import { Construction } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface RouteStubProps {
  title: string;
  owner: "Dev A" | "Dev B";
  route: string;
  /** SRS requirement IDs this page implements. */
  srs: string;
  /** Design file(s) in design-screens/01-Website/, if any. */
  designs?: string[];
  /** Dynamic segment values, shown so navigation can be checked. */
  params?: Record<string, string>;
}

/**
 * Phase 0 placeholder. Replace the whole page body when you build the screen.
 * Delete this component once no page uses it.
 */
export function RouteStub({ title, owner, route, srs, designs = [], params }: RouteStubProps) {
  return (
    <section className="container-page py-16 sm:py-24">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="yellow">{owner}</Badge>
        <Badge tone="muted">{route}</Badge>
        <Badge tone="muted">{srs}</Badge>
      </div>
      <h1 className="mt-6 text-4xl break-words sm:text-6xl">{title}</h1>
      <p className="mt-4 flex items-center gap-2 text-muted">
        <Construction aria-hidden="true" className="size-5 shrink-0" />
        Placeholder page. Not built yet.
      </p>
      {params && Object.keys(params).length > 0 ? (
        <dl className="mt-6 grid gap-2 text-sm">
          {Object.entries(params).map(([key, value]) => (
            <div key={key} className="flex flex-wrap gap-2">
              <dt className="text-muted">{key}:</dt>
              <dd className="font-mono break-all">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {designs.length > 0 ? (
        <div className="mt-8">
          <h2 className="font-sans text-xs font-semibold tracking-[0.2em] text-muted uppercase">Designs</h2>
          <ul className="mt-3 flex flex-col gap-1 text-sm">
            {designs.map((file) => (
              <li key={file} className="font-mono break-all">
                {file}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
