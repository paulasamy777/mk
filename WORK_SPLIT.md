# TripIt website: work split (Dev A / Dev B)

Two developers, one repo, zero merge conflicts. Each developer owns whole folders. If you need to change something you don't own, ask first and do it in its own small PR.

## 1. Ownership

### Dev A: public website (marketing + catalog)

| Route | Folder | SRS | Designs |
| --- | --- | --- | --- |
| `/` | `src/app/(site)/page.tsx` | WEB-10..14 | 01-Home |
| `/trips` | `src/app/(site)/trips/page.tsx` | WEB-20..26 | 02-Trips-Catalog |
| `/trips/[slug]` | `src/app/(site)/trips/[slug]/` | WEB-30..37 | 03-Trip-Page |
| `/plan-a-trip` | `src/app/(site)/plan-a-trip/` | WEB-100..105 | 25, 26 |
| `/contact` | `src/app/(site)/contact/` | WEB-110, 112 | (none, build from components) |
| `/faq` | `src/app/(site)/faq/` | WEB-111, 112 | (none, build from components) |

Dev A also owns:

- `src/app/(site)/**`
- `src/features/site/**` (home sections, trip cards, catalog filters, trip page sections, plan-a-trip steps, contact, FAQ)
- `src/lib/estimate.ts`
- `src/app/sitemap.ts`
- Mock data: `src/lib/api/mock/data/site.ts`, `trips.ts`, `estimate-rules.ts`

### Dev B: family flows (accounts, booking, payments, self-service)

| Route | Folder | SRS | Designs |
| --- | --- | --- | --- |
| `/sign-in` | `src/app/(family)/sign-in/` | WEB-41, 44 | (none) |
| `/sign-up` | `src/app/(family)/sign-up/` | WEB-40 | (none) |
| `/forgot-password` | `src/app/(family)/forgot-password/` | WEB-42 | (none) |
| `/book/[slug]` | `src/app/(family)/book/[slug]/` | WEB-50..57, PAY-01..07 | 04..09 |
| `/pay/[status]` | `src/app/(family)/pay/[status]/` | PAY-08, 09 | 10, 11 |
| `/booking/[code]` | `src/app/(family)/booking/[code]/` | WEB-60, 61 | 12 |
| `/my` | `src/app/(family)/my/page.tsx` | WEB-70..76 | 13 |
| `/my/room` | `src/app/(family)/my/room/` | WEB-80..83 | 14..19 |
| `/my/id-upload` | `src/app/(family)/my/id-upload/` | WEB-90..94 | 20..24 |
| `/sign/[token]` | `src/app/(family)/sign/[token]/` | WEB-120, 121 | (none) |

Dev B also owns:

- `src/app/(family)/**` (including its noindex `layout.tsx`)
- `src/features/family/**`
- `src/stores/authStore.ts`, `src/stores/bookingDraftStore.ts`
- `src/lib/validation/**`
- Mock data: `src/lib/api/mock/data/bookings.ts`

### Shared (nobody owns alone)

Change these only in a **dedicated PR** named `shared/<what>`, and the **other developer must approve it**:

- `src/app/layout.tsx`, `src/app/providers.tsx`, `src/app/globals.css`, `src/app/not-found.tsx`, `src/app/error.tsx`, `src/app/robots.ts`
- `src/components/ui/**`, `src/components/layout/**`, `src/components/motion/**`
- `src/lib/api/types.ts`, `http.ts`, `index.ts`, `errors.ts`, `query-keys.ts`, `src/lib/api/mock/index.ts`
- `src/lib/format.ts`, `src/lib/env.ts`, `src/lib/cn.ts`
- `src/types/**`, `src/config/**`
- `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs`, `next.config.ts`, `.env.example`
- `PROJECT_RULES.md`, `WORK_SPLIT.md`

Tips to avoid touching shared files:

- Need a new component only you use? Put it in your `features/` folder. Promote it to `components/ui` later in a `shared/` PR if both of you need it.
- Need a new API call? Add it in one `shared/api-<name>` PR (types + http + mock together), merge it fast, then build your feature on top.
- Adding a dependency? Tell the other dev first, add it in its own PR so `package-lock.json` conflicts never mix with feature work.

## 2. Branching rules

- **1 Task = 1 Branch = 1 PR.**
- **Never push directly to `main`.** `main` only changes through reviewed PRs. (Recommended: turn on branch protection for `main` in GitHub → Settings → Branches: require a PR and 1 approval.)
- Branch names:
  - Dev A: `a/<task-id>-<short-name>` for example `a/A-03-trips-catalog`
  - Dev B: `b/<task-id>-<short-name>` for example `b/B-02-sign-up`
  - Shared: `shared/<short-name>` for example `shared/api-room-pick`
- Start every task from fresh `main`:
  ```powershell
  git checkout main
  git pull origin main
  git checkout -b a/A-03-trips-catalog
  ```
- Keep your branch up to date while you work (no force-push needed):
  ```powershell
  git fetch origin
  git merge origin/main
  ```
- Commit messages: `A-03: add trip card grid` / `B-02: validate phone on sign-up`.
- Open the PR on GitHub, paste the checklist from `PROJECT_RULES.md`, request a review from the other developer.
- Merge with **Squash and merge**, then delete the branch.
- Small PRs (under ~400 changed lines) merge faster and conflict less.

## 3. Suggested order

| Week | Dev A | Dev B |
| --- | --- | --- |
| 1 | Home (A-01), Trips catalog (A-02) | Sign-in / sign-up / forgot password (B-01..B-03) |
| 2 | Trip page with all states (A-03) | Booking flow steps 1–4 (B-04) |
| 3 | Plan a Trip (A-04) | Payment return + boarding pass (B-05), My Trips (B-06) |
| 4 | Contact, FAQ, SEO (A-05, A-06) | Room with a friend (B-07), ID upload (B-08), Guardian signing (B-09) |

The one handoff: Dev A's trip page "Book" button links to `/book/[slug]` (Dev B). Agree the link shape (`/book/<slug>?code=<schoolCode>`) and nothing else needs coordinating.
