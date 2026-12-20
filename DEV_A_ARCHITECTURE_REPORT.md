# Dev A architecture report

This is the guide to the public-website half of the TripIt web app (the part Dev A owns), written after a senior
audit of tasks **A-01 to A-12** against `TripIt-SRS.pdf` v1.0, the approved `design-screens/01-Website/` screens and
the engineering standards below. It explains how the pieces fit, what each task does, what the audit found and
changed, and how everything is verified.

Branch: `refactor/dev-a-senior-audit`. Task numbers follow the merged pull requests on `main` (A-01 catalog,
A-02 trip page, ... A-12 QA).

---

## 1. System architecture

### 1.1 The big picture

```
                       Browser
   ┌─────────────────────────────────────────────────────────┐
   │ Client Components ("use client")                        │
   │  TanStack Query  ── catalog list, resolve-code,         │
   │                     estimate rules, plan submit          │
   │  Zustand         ── Plan a Trip draft (planStore)        │
   │  motion/react    ── FadeIn, page fade, hero, steps       │
   └───────────────▲───────────────────────────┬─────────────┘
                   │ RSC payload / HTML        │ api.* (same client)
   ┌───────────────┴───────────────┐           │
   │ Next.js 16 server (App Router)│           │
   │  Server Components: pages,    │           │
   │  metadata, OG images, sitemap │           │
   │  features/site/data.ts        │           │
   │   unstable_cache + tags       │           │
   │   React cache (per request)   │           │
   │  POST /api/revalidate ◄───────┼── signed call from tripit-backend
   └───────────────┬───────────────┘           │
                   │ api.*                     │
                   ▼                           ▼
        src/lib/api/index.ts  ── NEXT_PUBLIC_USE_MOCK? ──► mock/ (dev, tests, demo)
                   │
                   ▼
        http.ts: fetch + 15 s timeout + SRS 7.3 errors + zod schemas
                   │
                   ▼
        tripit-backend  /api/v1  (GET /site, GET /trips, GET /trips/:slug,
                                  POST /trips/resolve-code, POST /plan-requests ...)
```

**The site is API-only (SRS section 4 intro).** There is no Prisma, no tRPC and no database access anywhere in this
repo. Every read and write goes through one typed client, `api` from `src/lib/api`, which has two
implementations of the same `TripItApi` interface:

- `httpApi` (`src/lib/api/http.ts`): the real REST client.
- `mockApi` (`src/lib/api/mock/`): in-memory data shaped exactly like SRS section 7.

`src/lib/env.ts` picks one. **Mock is on by default in `next dev` and tests and off by default in production builds**
(WEB-06, "never show fake sample data in production"). A demo deploy without a backend must set
`NEXT_PUBLIC_USE_MOCK=true` on purpose.

### 1.2 App Router structure

```
src/app/
  layout.tsx            root: fonts, <Header/>, <main>, <Footer/>, <Providers/>      (shared)
  providers.tsx         QueryClient + MotionConfig reducedMotion="user"             (shared)
  error.tsx             root Error State with retry()                                (shared)
  robots.ts             WEB-04 private routes disallowed                             (shared)
  sitemap.ts            static pages + public trips                                  (Dev A)
  (site)/               Dev A, indexed
    template.tsx        page fade on client navigations (WEB-03)
    page.tsx            /                    A-04..A-06
    trips/page.tsx      /trips               A-01
    trips/[slug]/       /trips/[slug]        A-02, A-03 (+ loading, error, not-found, OG image)
    plan-a-trip/        /plan-a-trip, /sent  A-07, A-08
    contact/ faq/       /contact, /faq       A-09, A-10
    api/revalidate/     POST /api/revalidate A-11
    **/opengraph-image  per-page OG cards    A-11
  (family)/             Dev B, every route noindex via its layout
```

Route groups in parentheses don't appear in URLs. They only split ownership and layouts.

### 1.3 Server vs Client Components

The rule used everywhere: **pages, data loading, metadata and anything SEO-visible are Server Components; only
the interactive leaf is a Client Component.**

| Server (no JS shipped) | Client (`"use client"`) | Why it is client |
| --- | --- | --- |
| All `page.tsx`, `generateMetadata`, `opengraph-image.tsx`, `sitemap.ts` | `TripsCatalog`, `CatalogFilters`, `SchoolCodeField` | filters, school-code unlock, sheet |
| `TripHero`, `TripSections`, `BookingBox` | `BookButton` | reads `?school=` to pass `?code=` to Dev B |
| Home sections (`WhoWeAre`, `Destinations` ...) | `SchoolTripGate` | code entry and re-check |
| `features/site/data.ts` loaders | `PlanTrip` and its steps, `planStore` | multi-step form state |
| | `FadeIn`, `HeroBackdrop`, `(site)/template.tsx` | motion needs the browser |
| | `FaqTabs`, `ContactForm`, `RefreshButton` | tabs, form, `router.refresh()` |

A Server Component can render a Client Component and pass server-rendered children into it (for example
`<FadeIn><WhoWeAre/></FadeIn>`), so wrapping a section in motion does not make the section itself client code.

### 1.4 Data, validation and caching flow

1. **Server pages** call loaders in `src/features/site/data.ts`: `getTrip`, `getSiteOrNull`,
   `getPublicTripsOrNull`, `isSchoolCodeFor`.
2. Each loader wraps `api.*` in **`unstable_cache`** with tags `site`, `trips` and `trip:<slug>` plus a short
   safety-net `revalidate` (60 s trips, 300 s site), and in React **`cache`** so a page, its metadata and its OG
   image share one call per request.
3. `httpApi` runs every public response through a **zod schema** (`src/lib/api/schemas.ts`). A wrong shape
   (renamed field, float money) becomes an `ApiError` (502), so the page shows its Error State instead of crashing
   or printing a wrong price. A compile-time check in the same file guarantees each schema matches its TypeScript
   type, and a unit test runs every mock response through the same schemas.
4. Requests have a **15 s timeout**; network failures and timeouts also become `ApiError`s with a friendly message
   (SRS 7.3: never show raw codes).
5. **On-demand revalidation (WEB-05).** The backend calls `POST /api/revalidate` with
   `X-TripIt-Timestamp` and `X-TripIt-Signature: sha256=<HMAC-SHA256(secret, "<timestamp>.<raw body>")>` and
   `{ "tags": ["site" | "trips" | "trip:<slug>"] }`. The route checks the body size (8 KB), the 300-second replay
   window, the signature with `crypto.timingSafeEqual`, then the tag format, and calls
   `revalidateTag(tag, "max")` (stale-while-revalidate). `REVALIDATE_SECRET` is read through the zod-validated
   `src/lib/env.server.ts` and must be at least 32 characters, otherwise the route answers 503.
6. **API failure fallback (finalized decision).** Because `unstable_cache` keeps the last good entry when a refresh
   fails, visitors keep seeing the **stale cached page** during an outage. When there is no cache at all, pages show
   the **Error State with Retry** (`error.tsx` with `retry()`, or an inline `ErrorState` plus `RefreshButton`). There
   is no code path that substitutes sample data in production.

### 1.5 TanStack Query and Zustand

- **TanStack Query** owns server state in the browser: the catalog list (seeded with the server's cached list as
  `initialData`), school-code resolution, estimate rules and the Plan a Trip submit mutation. Defaults in
  `providers.tsx`: 60 s `staleTime`, no refetch on focus, no retry on 4xx, one retry on 5xx. Keys come only from
  `src/lib/api/query-keys.ts`.
- **Zustand** owns one piece of client state: the Plan a Trip draft (`features/site/plan/planStore.ts`), shared by
  the five steps, the desktop estimate panel and the phone estimate bar. It is intentionally not persisted.

### 1.6 Motion layer (WEB-03)

| Piece | Where | What it does |
| --- | --- | --- |
| `MotionConfig reducedMotion="user"` | `app/providers.tsx` | every motion/react animation follows `prefers-reduced-motion` (transforms off) |
| `FadeIn`, `staggerDelay` | `components/motion/FadeIn.tsx` | section entrance on scroll, once; same initial state on server and client (no hydration mismatch) |
| Page transition | `app/(site)/template.tsx` | opacity fade on client navigations; the first page of a visit is not animated (LCP); skipped under reduced motion |
| Hero settle | `features/site/home/HeroBackdrop.tsx` | photo eases from 1.06 to 1 scale; visible from first paint |
| Plan steps, FAQ panels | `StepCard.tsx`, `FaqTabs.tsx` | newly opened step or tab fades up |
| Hovers | Tailwind `transition-*` on cards and buttons | image zoom on trip cards, button colour; CSS reduced-motion override in `globals.css` |

Only `opacity` and `transform` animate, so nothing causes layout shift. The hero headline (the LCP element) is
never hidden.

### 1.7 Hand-off contracts

**To Dev B's booking flow.** The trip page's Book button links to `/book/<slug>/who`, plus `?code=<SCHOOL_CODE>`
when the visitor unlocked a school (from `?school=` on the trip page). B-11 redirects `/book/[slug]/[step]` to
`/book/[slug]` and keeps `?code=`. Built by `bookHref()` in `features/site/trip/states.ts` and covered by a unit test
and an e2e test.

**To tripit-backend (ENG-13).** The website relies on:

| Endpoint | Used by | Notes |
| --- | --- | --- |
| `GET /site` | home, contact, FAQ, plan, sent page | zod `siteContentSchema` |
| `GET /trips?school=` | catalog, home, sitemap | zod `tripListSchema`; school trips only with a valid code |
| `GET /trips/:slug` | trip page, OG image | zod `tripSchema`; 404 shows the friendly not-found |
| `POST /trips/resolve-code` `{ code }` | catalog unlock, school-only trip gate | returns `{ slug, schoolId, schoolName }`; 4xx means "wrong code" |
| `GET /plan-requests/estimate-rules` | Plan a Trip estimate | path to confirm with the backend lead |
| `POST /plan-requests` + `Idempotency-Key: <uuid>` | Plan a Trip submit | budget in integer piastres per student; same key must return the same request |
| calls `POST /api/revalidate` | backend → website | HMAC-SHA256 over `timestamp.rawBody`, 300 s window, tags `site`, `trips`, `trip:<slug>` |

---

## 2. Task by task

Viewport status for every task: the Playwright suite loads every public page at **320, 390, 768, 1024 and
1440 px**, scrolls it, and asserts `document.scrollWidth <= innerWidth` and that every visible input, select and
textarea is at least 16 px. All pass. axe (WCAG 2.0/2.1 A and AA) runs on every public page at 390 and 1440 px.
All pass.

### A-01 Trips catalog (`/trips`, WEB-20..26)

- **Files:** `app/(site)/trips/page.tsx`, `features/site/catalog/*` (`TripsCatalog`, `CatalogFilters`,
  `SchoolCodeField`, `TripCard`, `ClosingSoonRail`, `DestinationTiles`, `PlanTripCta`, `catalog.ts`).
- **How it works:** a client catalog with a type switch, month and sort selects (a Sheet on phones), a small
  "School code" field in the filter row that calls `POST /trips/resolve-code`, a Closing soon rail, an equal-height
  card grid (`auto-rows-fr` + `h-full` + two-line clamp) and By destination tiles. Pure filtering and formatting
  live in `catalog.ts`.
- **Why these tools:** TanStack Query for the list and code resolution (cache per code, no school trips carried
  across codes); the URL (`?school=`, `?destination=`) as the shareable state.
- **Audit findings and fixes:**
  - The list loaded only in the browser, so the first HTML had no trip cards (bad for SEO and slow phones) and an
    API outage always showed an error even when a cached list existed. **Fix:** the page now loads the public list
    through the tagged server cache and passes it as `initialData`.
  - **Overflow at 1024 px** (page 1107 px wide): the type switch, code field and both selects shared one row from
    `lg`. **Fix:** the row goes side by side from `xl` (1280 px).
  - Resolve-code used an ad-hoc query key. **Fix:** `queryKeys.trips.resolveCode(code)`.
  - Cards now rise in by row (`FadeIn` + `staggerDelay`).
- **Verified:** placeholder "School code" (WEB-20), equal heights (WEB-21), small control (WEB-22), no count line
  (WEB-23, e2e), phone sheet (WEB-24), school trips hidden until a code (WEB-25, unit + e2e), 16 px inputs (WEB-26).

### A-02 Trip page (`/trips/[slug]`, WEB-30..35, WEB-37)

- **Files:** `app/(site)/trips/[slug]/{page,loading,error,not-found,opengraph-image}.tsx`,
  `features/site/trip/{TripHero,TripSectionNav,TripSections,BookingBox,BookButton,SchoolTripGate,trip.ts,school-gate.ts}`.
- **How it works:** server-rendered hero, a sticky section nav, nine numbered sections in SRS order and a sticky
  booking box (desktop) or bottom bar (phone) with face price, "Fees included", payment options, deadline in Cairo
  time and Book.
- **Audit findings and fixes:**
  - **No school-only gate.** A school trip opened by URL showed everything, and its name and price leaked through
    the page title, description and Open Graph image. **Fix (finalized decision):** if `visibility === "school"`,
    the page renders `SchoolTripGate` unless `?school=CODE` resolves (server-side, `isSchoolCodeFor`) to the trip's
    school. The gate checks a typed code in the browser for instant feedback, then reloads with `?school=` so the
    server re-checks before rendering any detail. Metadata and the OG image are generic for school trips.
  - Sections after the overview now rise in as they scroll into view.
- **Verified:** numbered sections (WEB-30), sticky box (WEB-31), "per student" / "per person" (WEB-32), installments
  with dates and the late-fee rule (WEB-33), pay-in-full saving in integer piastres (WEB-34), refund tiers with no
  gap (WEB-35), updates (WEB-37); no InstaPay/cash block (PAY-05, design deviation by SRS). The design's photo strip
  and "What this trip looks like" album are not in WEB-30 or the trip API, so they are not built.

### A-03 Trip states (WEB-36)

- **Files:** `features/site/trip/{states.ts,TripStateBadge.tsx,BookButton.tsx}`.
- **Rule:** sold out only when no seats remain (`isSoldOut`), a stale `sold_out` with seats left shows as open,
  no waitlist, spots left only when the switch is on.
- **Audit:** logic correct; no code changes. Added unit tests for every state and the spots-left rule.
- **Note:** an unknown slug shows the friendly not-found with `noindex`. Because the page streams behind
  `loading.tsx`, the HTTP status is already 200 at that point (documented Next.js behaviour); a real 404 would need
  a Proxy check before rendering. Kept the loading skeleton.

### A-04 Home hero (`/`, WEB-10)

- **Files:** `features/site/home/{HomeHero,HeroBackdrop,LeavingSoon}.tsx`.
- **Audit and fixes:** no motion at all. **Fix:** the hero photo settles in (`HeroBackdrop`) and the Leaving soon
  strip fades up. The headline stays unanimated, so LCP is unaffected. No "seats left" on home cards (WEB-13, e2e).

### A-05 How it works (WEB-11)

- **Files:** `features/site/home/HowItWorks.tsx`.
- **Audit:** step 3 reads exactly "Parents pay a deposit and then installments. Everyone sees every date." Now
  locked by an e2e test. Section entrance added.

### A-06 Rest of home (WEB-10, WEB-12, WEB-14)

- **Files:** `WhoWeAre`, `Destinations`, `SchoolsProof`, `FromTheRoad`, `TripFilms`, `AfterTheTrip`, `ClosingCta`.
- **Audit and fixes:** every section now enters with `FadeIn`. axe flagged the star rating (`aria-label` on a plain
  `span`). **Fix:** `role="img"`. Sections fed by `GET /site` still hide themselves when the API has nothing
  (no sample data).

### A-07 Plan a Trip steps 1-3 (WEB-100..102, WEB-104)

- **Files:** `app/(site)/plan-a-trip/page.tsx`, `features/site/plan/{PlanTrip,StepCard,SchoolStep,WhereWhenStep,GroupStep,EstimatePanel,useEstimate,plan.ts,planStore.ts}`, `lib/estimate.ts`.
- **How it works:** a five-step accordion in a Zustand store, zod per step, a live estimate from the dashboard's
  rules (`calculateEstimate`, pure), "Somewhere else" priced on request, a sticky estimate bar on phones that never
  covers inputs (`scroll-mb-28`).
- **Audit and fixes:** opened steps now fade up. Added tests for bands, extras, day limits, on-request and the Cairo
  month list.

### A-08 Plan a Trip steps 4-5 and sent page (WEB-100, WEB-103, WEB-105)

- **Files:** `BudgetStep`, `DetailsStep`, `idempotency.ts`, `ResetPlanDraft`, `plan-a-trip/sent/page.tsx`.
- **Audit findings and fixes (finalized decisions):**
  - **No `Idempotency-Key`.** **Fix:** a UUID per request content (`keyForPayload`), sent as a header on
    `POST /plan-requests`, reused on retries of the same answers, new once an answer changes.
  - The form unlocked again in the moment between success and the redirect. **Fix:** locked while pending **and**
    after success; Enter is ignored too.
  - Budget unit was implied. **Fix:** labelled "Budget per student, in EGP" with a helper line
    ("About EGP 292,500 in total for 45 students"); still sent as integer piastres.
- **Verified:** e2e walks all five steps and lands on the sent page, which says when to expect a reply.

### A-09 Contact (`/contact`, WEB-110, WEB-112)

- **Files:** `app/(site)/contact/page.tsx`, `features/site/contact/*`.
- **Audit:** online-status line, WhatsApp and contact details from `GET /site`; when WhatsApp or email is not
  configured the page falls back to what exists (WEB-06). Entrance added. No other changes.

### A-10 FAQ (`/faq`, WEB-111, WEB-112)

- **Files:** `app/(site)/faq/page.tsx`, `features/site/faq/{FaqTabs,FaqHashTab}.tsx`.
- **Audit:** Parents, Schools and Students tabs with keyboard support and `#hash` deep links; FAQPage JSON-LD.
  Tab panels now fade in; closing card enters with `FadeIn`.

### A-11 SEO and caching (WEB-04, WEB-05)

- **Files:** `features/site/seo/*`, `app/sitemap.ts`, `app/robots.ts`, `app/(site)/api/revalidate/route.ts`,
  `lib/env.server.ts`, every `opengraph-image.tsx`.
- **Audit findings and fixes:**
  - `robots.txt` lacked `/account` (named in WEB-04) and `/plan-a-trip/sent`, `/api/`. **Fixed.**
  - `REVALIDATE_SECRET` was read unvalidated and missing from `.env.example`. **Fixed** (zod, 32+ chars, documented).
  - Signature logic was inline in the route. **Moved** to `revalidate-signature.ts` and unit tested (window edges,
    tampered body, wrong secret, swapped timestamp, malformed headers).
  - School trips leaked through metadata and OG images. **Fixed** (see A-02).
- **Verified (e2e):** every private route is `noindex`; public pages have title, description, canonical and an OG
  image that renders as PNG; trip JSON-LD; sitemap lists public trips only; signed revalidate returns 200, a 301 s
  old call 401, a bad signature 401 and unknown tags 400.

### A-12 QA pass

- **Audit findings and fixes:**
  - **No automated tests existed.** Added Vitest (54 unit tests) and Playwright with axe (94 e2e tests), plus a
    GitHub Actions workflow running every ENG-10 gate on pull requests.
  - `FadeIn` read `useReducedMotion()` during render, which is `null` on the server: a hydration mismatch for anyone
    with reduced motion on. **Fixed** with `MotionConfig` and a fixed initial state.
  - Root `error.tsx` used `reset()`, which re-renders without re-fetching. **Fixed** to `retry()`.
  - ESLint now fails on `any`, unused variables and any warning (`--max-warnings=0`). A source-tree test guards the
    golden rules (installment spelling, the hidden partner brand, white on yellow, raw hex colours).

### Shared files touched (please review, Dev B)

`src/lib/api/{http,types,query-keys,schemas}.ts`, `src/lib/api/mock/index.ts`, `src/lib/env.ts`,
`src/lib/env.server.ts`, `.env.example`, `src/app/{providers,error,robots}.tsx/ts`,
`src/components/motion/FadeIn.tsx`, `eslint.config.mjs`, `package.json`, `package-lock.json`.
Each change is small and explained above. `@types/node` moved from `^20` to `^22` to match `.nvmrc` (22) and let
Vitest install. `api.plan.submit` now takes `(input, { idempotencyKey })`.

---

## 3. Known follow-ups (not built in this pass)

1. Dev B's endpoints (auth, me, bookings, payments, sign) still cast responses without zod. The pattern in
   `schemas.ts` is ready for Dev B to extend.
2. The catalog's trip type (Desert, Sea, Day, Seniors) is derived from destination and name until the API returns a
   `category` field.
3. A real 404 status for unknown trips needs a Proxy pre-check (today: friendly page + `noindex`).
4. Under reduced motion, short opacity fades remain; all movement is removed.
5. SRS 8.5 suggests React Hook Form and shadcn/ui; the existing forms use zod with controlled state and custom
   primitives. They work and are tested, so they were not migrated.
6. ENG-10 also lists a Docker build gate; the repo has no Dockerfile yet.

---

## 4. Test and gate results

Run on the audit branch (Node 22, Linux):

| Gate | Command | Result |
| --- | --- | --- |
| Type check | `npm run typecheck` | 0 errors |
| Lint | `npm run lint` (`--max-warnings=0`) | 0 errors, 0 warnings |
| Unit tests | `npm test` | 7 files, 54 tests passed |
| Build | `npm run build` | succeeds; also built with `NEXT_PUBLIC_USE_MOCK=true` for e2e |
| E2E | `npm run test:e2e` | 94 passed: overflow + 16 px inputs at 5 widths x 10 pages, axe x 20, SEO, revalidate, flows |
| Dev script | `package.json` | `"dev": "next dev"` (no `--turbo`) |

The production build without a backend logs "We couldn't reach TripIt" while prerendering, which is expected and
shows that no sample data is used in production.
