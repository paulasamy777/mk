import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Eyebrow + big heading used by every home section (01-Home.jpg). */
export function SectionHeading({
  id,
  eyebrow,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-sm font-semibold tracking-[0.2em] text-muted uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-4 text-4xl sm:text-6xl">
        {children}
      </h2>
    </div>
  );
}
