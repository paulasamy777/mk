import { Play } from "lucide-react";
import Image from "next/image";
import { isRemoteImage } from "@/features/site/catalog/catalog";
import type { Film } from "@/types";

/**
 * "Trip films" (WEB-10, WEB-12: films come from GET /site). id="films" is the target of the
 * header's "Films" link and the hero's "Watch the film". Each film opens where it is hosted.
 */
export function TripFilms({ films, instagramUrl }: { films: Film[]; instagramUrl: string | null }) {
  const shown = films.slice(0, 3);
  if (shown.length === 0) return null;

  return (
    <section id="films" aria-labelledby="films-title" className="container-page scroll-mt-24 py-12 sm:py-16">
      <div className="flex items-end justify-between gap-4">
        <h2 id="films-title" className="text-3xl sm:text-4xl">
          Trip films
        </h2>
        {instagramUrl ? (
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-sm text-muted hover:text-text sm:text-base"
          >
            Watch on Instagram
          </a>
        ) : null}
      </div>

      {/* Three portrait films in a row at every width, as in both designs. */}
      <ul className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-5">
        {shown.map((film) => (
          <li key={film.id} className="min-w-0">
            <a
              href={film.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Play ${film.title}`}
              className="group relative block aspect-[9/16] overflow-hidden rounded-xl bg-surface-2 sm:rounded-card"
            >
              {film.thumbnail.src ? (
                <Image
                  src={film.thumbnail.src}
                  alt={film.thumbnail.alt}
                  fill
                  unoptimized={isRemoteImage(film.thumbnail.src)}
                  sizes="(min-width: 640px) 33vw, 30vw"
                  className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-105"
                />
              ) : null}
              <span aria-hidden="true" className="absolute inset-0 bg-ink/20 transition-colors group-hover:bg-ink/0" />
              <span
                aria-hidden="true"
                className="absolute inset-0 m-auto inline-flex size-10 items-center justify-center rounded-full bg-ink/70 backdrop-blur-sm transition-transform group-hover:scale-110 sm:size-16"
              >
                <Play className="size-4 fill-current sm:size-6" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
