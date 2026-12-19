import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-page flex flex-1 flex-col items-start justify-center gap-6 py-24">
      <h1 className="text-5xl sm:text-7xl">Page not found</h1>
      <p className="max-w-md text-muted">This page doesn&apos;t exist or has moved.</p>
      <ButtonLink href="/trips">See trips</ButtonLink>
    </section>
  );
}
