import Image from "next/image";
import { isRemoteImage } from "@/features/site/catalog/catalog";
import { cn } from "@/lib/cn";
import type { ImageRef } from "@/types";
import { SectionHeading } from "./SectionHeading";

/** "From the road" gallery (WEB-10, WEB-12: photos come from GET /site). One big photo and two stacked. */
export function FromTheRoad({ photos, instagramUrl }: { photos: ImageRef[]; instagramUrl: string | null }) {
  const shown = photos.filter((p): p is ImageRef & { src: string } => Boolean(p.src)).slice(0, 3);
  if (shown.length === 0) return null;

  return (
    <section aria-labelledby="from-the-road-title" className="container-page py-16 sm:py-24">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeading id="from-the-road-title" eyebrow="Past trips">
          From the road.
        </SectionHeading>
        {instagramUrl ? (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-yellow hover:underline"
          >
            @tripit.eg
          </a>
        ) : null}
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-[1.4fr_1fr] lg:grid-rows-2">
        {shown.map((photo, index) => (
          <li
            key={photo.src}
            className={cn(
              "relative min-w-0 overflow-hidden rounded-card bg-surface-2",
              index === 0 ? "col-span-2 aspect-[4/3] lg:col-span-1 lg:row-span-2 lg:aspect-auto" : "aspect-[4/3] lg:aspect-[5/3]",
            )}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              unoptimized={isRemoteImage(photo.src)}
              sizes={index === 0 ? "(min-width: 1024px) 800px, 100vw" : "(min-width: 1024px) 560px, 50vw"}
              className="object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
