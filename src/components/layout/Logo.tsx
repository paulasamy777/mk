import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/** UX-05: always the real logo file, never a typed letter in a box. */
export function Logo({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Link href="/" aria-label="TripIt home" className={cn("inline-flex shrink-0 items-center", className)}>
      <Image
        src="/images/06-TripIt-Logo.png"
        alt="TripIt"
        width={503}
        height={536}
        priority={priority}
        className="h-10 w-auto sm:h-11"
      />
    </Link>
  );
}
