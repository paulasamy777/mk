import { USE_MOCK } from "@/lib/env";
import { httpApi } from "./http";
import { mockApi } from "./mock";
import type { TripItApi } from "./types";

/**
 * The one API client the whole site uses. NEXT_PUBLIC_USE_MOCK=true → in-repo mock data.
 * Import as: `import { api } from "@/lib/api";`
 */
export const api: TripItApi = USE_MOCK ? mockApi : httpApi;

export { ApiError, getErrorMessage, isApiError } from "./errors";
export { queryKeys } from "./query-keys";
export type * from "./types";
