import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

/**
 * Open Graph cards for the public pages (SRS WEB-04).
 *
 * The image renderer cannot read Tailwind tokens, so this palette mirrors
 * `globals.css` (ink, surface-2, text, muted, yellow, on-yellow). Keep them in sync.
 * Yellow always carries dark text, same as the site.
 */
const OG = {
  ink: "#0a0a09",
  text: "#f4f3ee",
  muted: "#a6a499",
  surface: "#201f1c",
  yellow: "#fedb00",
  onYellow: "#0a0a09",
} as const;

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const FONT_DIR = join(process.cwd(), "src/features/site/seo/fonts");

async function loadFonts() {
  const [regular, bold] = await Promise.all([
    readFile(join(FONT_DIR, "familjen-grotesk-latin-400-normal.woff")),
    readFile(join(FONT_DIR, "familjen-grotesk-latin-700-normal.woff")),
  ]);
  return [
    { name: "Familjen Grotesk", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Familjen Grotesk", data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };

/**
 * Image for the card background, read from /public and inlined (the renderer needs a data URL).
 * Remote URLs are not fetched on purpose: the server would request whatever host the API names,
 * which could be used to probe internal services. A trip with a remote photo gets the plain card.
 */
async function imageSource(src: string | null | undefined): Promise<string | null> {
  if (!src || !src.startsWith("/") || src.startsWith("//") || src.includes("..")) return null;
  const ext = src.split(".").pop()?.toLowerCase() ?? "";
  const mime = MIME[ext];
  if (!mime) return null;
  try {
    const file = await readFile(join(process.cwd(), "public", src));
    return `data:${mime};base64,${file.toString("base64")}`;
  } catch {
    return null;
  }
}

interface OgCardInput {
  /** Small yellow label above the title, e.g. "FAQ" or the trip dates. */
  eyebrow: string;
  title: string;
  /** One line under the title. */
  subtitle?: string;
  /** Yellow pill at the bottom right, e.g. a price. */
  badge?: string;
  /** Text next to the badge, e.g. "Fees included". */
  badgeNote?: string;
  /** Photo behind the card (path under /public or https URL). */
  image?: string | null;
}

export async function renderOgCard({
  eyebrow,
  title,
  subtitle,
  badge,
  badgeNote,
  image,
}: OgCardInput): Promise<ImageResponse> {
  const [fonts, logo, photo] = await Promise.all([
    loadFonts(),
    imageSource("/images/06-TripIt-Logo.png"),
    imageSource(image),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          backgroundColor: OG.ink,
          color: OG.text,
          fontFamily: "Familjen Grotesk",
        }}
      >
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not to the page
          <img
            src={photo}
            alt=""
            width={OG_SIZE.width}
            height={OG_SIZE.height}
            style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
          />
        )}
        {/* Dark wash keeps text readable on any photo. */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundImage: photo
              ? `linear-gradient(90deg, ${OG.ink} 0%, rgba(10,10,9,0.88) 45%, rgba(10,10,9,0.35) 100%)`
              : `linear-gradient(135deg, ${OG.ink} 0%, ${OG.ink} 55%, ${OG.surface} 100%)`,
          }}
        />
        {!photo && (
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: "100%",
              height: 12,
              display: "flex",
              backgroundColor: OG.yellow,
            }}
          />
        )}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "64px 72px",
          }}
        >
          <div style={{ display: "flex" }}>
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element -- rendered to PNG, not to the page
              <img src={logo} alt="" width={75} height={80} />
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: 880 }}>
            <div
              style={{
                display: "flex",
                fontSize: 28,
                fontWeight: 700,
                color: OG.yellow,
                textTransform: "uppercase",
                letterSpacing: 2,
              }}
            >
              {eyebrow}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 16,
                fontSize: title.length > 40 ? 64 : 80,
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: -2,
              }}
            >
              {title}
            </div>
            {subtitle && (
              <div style={{ display: "flex", marginTop: 20, fontSize: 30, color: OG.muted, lineHeight: 1.3 }}>
                {subtitle}
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", minHeight: 64 }}>
            {badge && (
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {badgeNote && <div style={{ display: "flex", fontSize: 26, color: OG.text }}>{badgeNote}</div>}
                <div
                  style={{
                    display: "flex",
                    padding: "12px 28px",
                    borderRadius: 999,
                    backgroundColor: OG.yellow,
                    color: OG.onYellow,
                    fontSize: 32,
                    fontWeight: 700,
                  }}
                >
                  {badge}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
