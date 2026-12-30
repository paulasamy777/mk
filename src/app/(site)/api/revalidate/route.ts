import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { CACHE_TAG_PATTERN } from "@/features/site/seo/cache-tags";
import { verifyRevalidateSignature } from "@/features/site/seo/revalidate-signature";
import { getServerEnv } from "@/lib/env.server";

/**
 * Owner: Dev A. WEB-05: the API calls this when public content changes
 * (DSH-90: any trip switch "triggers a site revalidate").
 *
 * POST /api/revalidate
 *   X-TripIt-Timestamp: <unix seconds>
 *   X-TripIt-Signature: sha256=<hex HMAC-SHA256 of "<timestamp>.<raw body>" with REVALIDATE_SECRET>
 *   { "tags": ["site", "trips", "trip:<slug>"] }
 *
 * The timestamp is part of what is signed and must be within 5 minutes, so a captured
 * call cannot be replayed later. Tags are marked stale with the "max" profile: the next
 * visitor gets the cached page while a fresh one is built in the background. This call opens the
 * changed pages itself, so that visitor is not a family who would see an old number of seats.
 */

const MAX_BODY_BYTES = 8 * 1024;

const bodySchema = z.object({
  tags: z.array(z.string().regex(CACHE_TAG_PATTERN)).min(1).max(100),
});

function errorResponse(status: number, code: string, message: string) {
  // Same error shape as the API (SRS 7.3).
  return Response.json({ error: { code, message } }, { status });
}

/** Reads the body as UTF-8 text, or returns null as soon as it passes `limit` bytes. */
async function readBodyWithLimit(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** A page that does not open now is refreshed by its next visitor. */
async function openPages(origin: string, tags: string[]) {
  const paths = tags.map((tag) => (tag === "site" ? "/" : tag === "trips" ? "/trips" : `/trips/${tag.slice("trip:".length)}`));
  await Promise.allSettled(paths.map((path) => fetch(new URL(path, origin), { cache: "no-store", signal: AbortSignal.timeout(15_000) })));
}

export async function POST(request: Request) {
  const secret = getServerEnv().REVALIDATE_SECRET;
  if (!secret) {
    return errorResponse(503, "not_configured", "Revalidation is not configured.");
  }

  const timestamp = request.headers.get("x-tripit-timestamp") ?? "";
  const signature = request.headers.get("x-tripit-signature") ?? "";
  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return errorResponse(413, "too_large", "Request body is too large.");
  }

  // Content-Length can be missing or wrong, so count real bytes while reading and stop early.
  const raw = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (raw === null) {
    return errorResponse(413, "too_large", "Request body is too large.");
  }
  if (!verifyRevalidateSignature(secret, timestamp, raw, signature)) {
    return errorResponse(401, "invalid_signature", "Signature is missing, invalid or expired.");
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return errorResponse(400, "invalid_body", "Body must be JSON.");
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return errorResponse(400, "invalid_tags", "Tags must be site, trips or trip:<slug>.");
  }

  const tags = [...new Set(parsed.data.tags)];
  for (const tag of tags) revalidateTag(tag, "max");

  after(() => openPages(new URL(request.url).origin, tags));

  return Response.json({ revalidated: tags });
}
