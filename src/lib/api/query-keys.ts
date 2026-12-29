/**
 * TanStack Query keys. Always build keys here so invalidation works across features.
 * Usage: useQuery({ queryKey: queryKeys.trips.detail(slug), queryFn: () => api.trips.get(slug) })
 */
export const queryKeys = {
  site: ["site"] as const,
  trips: {
    all: ["trips"] as const,
    list: (school?: string) => ["trips", "list", school ?? "public"] as const,
    detail: (slug: string) => ["trips", "detail", slug] as const,
    resolveCode: (code: string) => ["trips", "resolve-code", code] as const,
  },
  me: {
    account: ["me", "account"] as const,
    trips: ["me", "trips"] as const,
    trip: (id: string) => ["me", "trips", id] as const,
    moments: (id: string) => ["me", "moments", id] as const,
  },
  bookings: {
    byCode: (code: string) => ["bookings", "code", code] as const,
    review: (id: string) => ["bookings", "review", id] as const,
  },
  payments: {
    status: (id: string) => ["payments", "status", id] as const,
  },
  sign: (token: string) => ["sign", token] as const,
  quote: (key: string) => ["quote", key] as const,
  plan: {
    estimateRules: ["plan", "estimate-rules"] as const,
  },
} as const;
