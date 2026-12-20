import { env } from "@/lib/env";
import { useAuthStore } from "@/stores/authStore";
import { toApiError } from "./errors";
import type { TripItApi } from "./types";

type Method = "GET" | "POST" | "PATCH" | "DELETE";

interface RequestOptions {
  method?: Method;
  body?: unknown;
  query?: Record<string, string | undefined>;
  headers?: Record<string, string>;
}

/** Low-level fetch wrapper: base URL, bearer token (ENG-01), JSON, SRS 7.3 errors. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const url = new URL(`${env.apiUrl}${path}`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== "") url.searchParams.set(key, value);
  }

  const headers: Record<string, string> = { Accept: "application/json", ...options.headers };
  const token = typeof window !== "undefined" ? useAuthStore.getState().token : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const response = await fetch(url, { method: options.method ?? "GET", headers, body });
  if (!response.ok) throw await toApiError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

const enc = encodeURIComponent;

export const httpApi: TripItApi = {
  site: {
    get: () => request("/site"),
  },
  trips: {
    list: (params) => request("/trips", { query: { school: params?.school } }),
    get: (slug) => request(`/trips/${enc(slug)}`),
    resolveCode: (code) => request("/trips/resolve-code", { method: "POST", body: { code } }),
  },
  auth: {
    signUp: (input) => request("/auth/signup", { method: "POST", body: input }),
    signIn: (input) => request("/auth/login", { method: "POST", body: input }),
    signOut: () => request("/auth/sign-out", { method: "POST" }),
    forgotPassword: (input) => request("/auth/password/forgot", { method: "POST", body: input }),
    resetPassword: (input) => request("/auth/password/reset", { method: "POST", body: input }),
    requestSetupCode: (input) => request("/auth/password/setup/code", { method: "POST", body: input }),
    setupPassword: (input) => request("/auth/password/setup", { method: "POST", body: input }),
  },
  me: {
    get: () => request("/me"),
    trips: () => request("/me/trips"),
    trip: (id) => request(`/me/trips/${enc(id)}`),
    cancelRequest: (id, input) =>
      request(`/me/trips/${enc(id)}/cancel-request`, { method: "POST", body: input }),
  },
  bookings: {
    create: (input) => request("/bookings", { method: "POST", body: input }),
    // Booking lookup by code for the boarding pass; confirm path with the backend lead.
    byCode: (code) => request(`/me/trips/${enc(code)}`),
    signSlip: (id, input) => request(`/bookings/${enc(id)}/slip`, { method: "POST", body: input }),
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
      return request(`/bookings/${enc(id)}/documents`, { method: "POST", body: form });
    },
    roomPick: (id, input) => request(`/bookings/${enc(id)}/room-pick`, { method: "POST", body: input }),
  },
  payments: {
    status: (paymentId) => request(`/payments/${enc(paymentId)}/status`),
  },
  sign: {
    get: (token) => request(`/sign/${enc(token)}`),
    requestCode: (token) => request(`/sign/${enc(token)}/code`, { method: "POST" }),
    submit: (token, input) => request(`/sign/${enc(token)}`, { method: "POST", body: input }),
  },
  plan: {
    estimateRules: () => request("/plan-requests/estimate-rules"),
    submit: (input) => request("/plan-requests", { method: "POST", body: input }),
  },
};
