import { Play } from "lucide-react";
import Image from "next/image";
import { SectionHeading } from "./SectionHeading";

const CARDS = [
  {
    title: "The photo album",
    body: "Every moment from the trip, sorted by day and ready to download.",
    image: { src: "/images/home/album.jpg", alt: "A big group photo of students on the dunes" },
    film: false,
  },
  {
    title: "The aftermovie",
    body: "A short film of your trip, cut by our team, to share and keep.",
    image: { src: "/images/home/gallery-3.jpg", alt: "Two students on a jet ski" },
    film: true,
  },
] as const;

/** "After the trip": album and aftermovie (WEB-10). */
export function AfterTheTrip() {
  return (
    <section aria-labelledby="after-the-trip-title" className="container-page py-16 sm:py-24">
      <SectionHeading id="after-the-trip-title" eyebrow="After the trip">
        It does not end at the coach.
      </SectionHeading>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {CARDS.map((card) => (
          <li
            key={card.title}
            className="relative flex aspect-[4/3] min-w-0 flex-col justify-end overflow-hidden rounded-card bg-surface-2 p-6 sm:aspect-[5/4] sm:p-10 lg:aspect-[5/4]"
          >
            <Image src={card.image.src} alt={card.image.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/10" />
            {card.film ? (
              <span
                aria-hidden="true"
                className="absolute top-5 right-5 inline-flex size-14 items-center justify-center rounded-full bg-ink/70 backdrop-blur-sm"
              >
                <Play className="size-5 fill-current" />
              </span>
            ) : null}
            <div className="relative min-w-0">
              <h3 className="text-3xl sm:text-4xl">{card.title}</h3>
              <p className="mt-3 max-w-md text-text/85">{card.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
