import type { z } from "zod";
import { env } from "@/lib/env";
import { useAuthStore } from "@/stores/authStore";
import { ApiError, toApiError } from "./errors";
import {
  estimateRulesSchema,
  planSubmitResponseSchema,
  quoteSchema,
  resolveCodeSchema,
  siteContentSchema,
  tripListSchema,
  tripSchema,
} from "./schemas";
import type { TripItApi } from "./types";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | undefined>;
  headers?: Record<string, string>;
  /** Parses the JSON body at runtime (public endpoints). A mismatch becomes an ApiError. */
  schema?: z.ZodType;
}

/** A request that hangs would hold a server render or a button spinner forever. */
const REQUEST_TIMEOUT_MS = 15_000;
/** File uploads (ID photos up to 10 MB, WEB-92) on a slow phone connection need far longer. */
const UPLOAD_TIMEOUT_MS = 120_000;

const UNREACHABLE_MESSAGE =
  "We couldn't reach TripIt. Check your connection and try again.";

/** Low-level fetch wrapper: base URL, bearer token (ENG-01), JSON, SRS 7.3 errors. */
export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = new URL(`${env.apiUrl}${path}`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    ...options.headers,
  };
  const token =
    typeof window !== "undefined" ? useAuthStore.getState().token : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const timeout =
    body instanceof FormData ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS;
  let response: Response;
  let json: unknown;
  try {
    response = await fetch(url, {
      method: options.method ?? "GET",
      headers,
      body,
      signal: AbortSignal.timeout(timeout),
    });
    if (!response.ok) throw await toApiError(response);
    if (response.status === 204) return undefined as T;
    // Reading the body can still time out, be cut off or be invalid JSON: same error path as fetch.
    json = await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const timedOut =
      error instanceof DOMException && error.name === "TimeoutError";
    const badBody = error instanceof SyntaxError;
    throw new ApiError(timedOut ? 504 : badBody ? 502 : 503, {
      code: timedOut ? "timeout" : badBody ? "invalid_response" : "network",
      message: timedOut
        ? "TripIt took too long to answer. Please try again."
        : badBody
          ? "Something went wrong. Please try again."
          : UNREACHABLE_MESSAGE,
    });
  }
  if (!options.schema) return json as T;
  const parsed = options.schema.safeParse(json);
  if (!parsed.success) {
    // The backend contract changed (ENG-13). Log the details for developers, show families a plain message.
    console.error(
      `[api] ${path} returned an unexpected shape`,
      parsed.error.issues.slice(0, 5),
    );
    throw new ApiError(502, {
      code: "invalid_response",
      message: "Something went wrong. Please try again.",
    });
  }
  return parsed.data as T;
}

const enc = encodeURIComponent;

export const httpApi: TripItApi = {
  site: {
    get: () => request("/site", { schema: siteContentSchema }),
  },
  trips: {
    list: (params) =>
      request("/trips", {
        query: { school: params?.school },
        schema: tripListSchema,
      }),
    get: (slug) => request(`/trips/${enc(slug)}`, { schema: tripSchema }),
    resolveCode: (code) =>
      request("/trips/resolve-code", {
        method: "POST",
        body: { code },
        schema: resolveCodeSchema,
      }),
  },
  auth: {
    signUp: (input) => request("/auth/signup", { method: "POST", body: input }),
    signIn: (input) => request("/auth/login", { method: "POST", body: input }),
    signOut: () => request("/auth/sign-out", { method: "POST" }),
    forgotPassword: (input) =>
      request("/auth/password/forgot", { method: "POST", body: input }),
    resetPassword: (input) =>
      request("/auth/password/reset", { method: "POST", body: input }),
    requestSetupCode: (input) =>
      request("/auth/password/setup/code", { method: "POST", body: input }),
    setupPassword: (input) =>
      request("/auth/password/setup", { method: "POST", body: input }),
  },
  me: {
    get: () => request("/me"),
    trips: () => request("/me/trips"),
    trip: (id) => request(`/me/trips/${enc(id)}`),
    cancelRequest: (id, input) =>
      request(`/me/trips/${enc(id)}/cancel-request`, {
        method: "POST",
        body: input,
      }),
    receipt: (id) => request(`/me/trips/${enc(id)}/receipt`),
    moments: (id) => request(`/me/trips/${enc(id)}/moments`),
    setPhotoConsent: (id, consent) =>
      request(`/me/trips/${enc(id)}/photo-consent`, {
        method: "PUT",
        body: { consent },
      }),
    save: (input) => request("/me", { method: "PATCH", body: input }),
    changePassword: (input) =>
      request("/me/password", { method: "POST", body: input }),
    requestEmailCode: () => request("/me/email/code", { method: "POST" }),
    confirmEmail: (code) =>
      request("/me/email/confirm", { method: "POST", body: { code } }),
  },
  bookings: {
    create: (input) => request("/bookings", { method: "POST", body: input }),
    // Booking lookup by code for the boarding pass; confirm path with the backend lead.
    byCode: (code) => request(`/me/trips/${enc(code)}`),
    signSlip: (id, input) =>
      request(`/bookings/${enc(id)}/slip`, { method: "POST", body: input }),
    review: (id) => request(`/bookings/${enc(id)}/review`),
    pay: (id, input) =>
      request(`/bookings/${enc(id)}/pay`, {
        method: "POST",
        body: { settle: input.settle },
        headers: { "Idempotency-Key": input.idempotencyKey },
      }),
    uploadDocument: (id, input) => {
      const form = new FormData();
      form.set("travellerId", input.travellerId);
      form.set("type", input.type);
      form.set("side", input.side);
      form.set("file", input.file);
      return request(`/bookings/${enc(id)}/documents`, {
        method: "POST",
        body: form,
      });
    },
    roomPick: (id, input) =>
      request(`/bookings/${enc(id)}/room-pick`, {
        method: "POST",
        body: input,
      }),
  },
  payments: {
    status: (paymentId) => request(`/payments/${enc(paymentId)}/status`),
  },
  sign: {
    get: (token) => request(`/sign/${enc(token)}`),
    requestCode: (token) =>
      request(`/sign/${enc(token)}/code`, { method: "POST" }),
    submit: (token, input) =>
      request(`/sign/${enc(token)}`, { method: "POST", body: input }),
  },
  quotes: {
    get: (key) => request(`/quotes/${enc(key)}`, { schema: quoteSchema }),
    answer: (key, input) =>
      request(`/quotes/${enc(key)}`, {
        method: "POST",
        body: input,
        schema: quoteSchema,
      }),
  },
  plan: {
    estimateRules: () =>
      request("/plan-requests/estimate-rules", { schema: estimateRulesSchema }),
    // The key makes a double-tap or a retry after a lost response create one request, not two.
    submit: (input, { idempotencyKey }) =>
      request("/plan-requests", {
        method: "POST",
        body: input,
        headers: { "Idempotency-Key": idempotencyKey },
        schema: planSubmitResponseSchema,
      }),
  },
};
