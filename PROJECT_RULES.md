# TripIt website: project rules

Read this once before your first PR. The full spec is `TripIt-SRS.pdf` (v1.0). When the SRS and a design disagree, **the SRS wins**.

Requirement types in the SRS:

- **Locked**: build exactly like this.
- **Rec.**: agree it with the lead first, then keep it.
- **Open** (`OP-01`..`OP-05`): **do not build**. Leave a clean seam and ask.

---

## 1. Golden rules (non-negotiable)

| # | Rule | Where it is enforced |
| --- | --- | --- |
| 1 | **Dark only, English only.** Background Ink `#0A0A09`, primary accent Yellow `#FEDB00`. Headings `Familjen Grotesk`, body `Geist` (both via `next/font/google` in `src/app/layout.tsx`). | `src/app/globals.css` tokens |
| 2 | **Dark text on yellow, always** (`bg-yellow text-on-yellow`). Never white text on yellow (UX-02). | ESLint rule |
| 3 | Spelling is **`installment`**, never `instalment`, in UI copy, identifiers, types, mock data, emails and exports. Some design images still show the old spelling: correct it as you build. | ESLint rule |
| 4 | **Never** mention or show **"Ticket Tribe"**, and **never** show a card fee amount. Families only see the face price in EGP plus **"Fees included"** (PAY-01). A 1,000 trip shows 1,000, never 1,050. | ESLint rule (Ticket Tribe), PR review (fees) |
| 5 | Money is **integer piastres** in data. Display with `formatEgpFromPiastres()` → `EGP 14,500` / `EGP 669.50`. Never do float maths on money. | `src/lib/format.ts` |
| 6 | **Mobile-first from 320px, zero horizontal overflow** (`document.scrollWidth === innerWidth`). Check 320, 390, 768 and 1440 (UX-11). | PR checklist |
| 7 | Every `<input>`, `<select>`, `<textarea>` is **at least 16px** (UX-10). Use the `Input` / `Select` / `Textarea` primitives. | `globals.css` base rule + primitives |
| 8 | **Do not build Open points.** "For schools" stays a placeholder link (`FOR_SCHOOLS_HREF` in `src/config/site.ts`). Apple/Google Wallet buttons stay hidden behind `features.walletPasses` (`src/config/features.ts`) and render only when `GET /site` reports `wallet.apple` / `wallet.google`. | Config flags |
| 9 | **No invented features.** If it is not in the SRS or a design, ask the lead first. | PR review |
| 10 | Dates and times are shown in **Cairo time** (`formatCairoDate`, `formatCairoDateTime`). | `src/lib/format.ts` |
| 11 | Copy is short. No new eyebrow labels, pills or filler. Never expose internal notes ("EGP only", "shared Paymob account", backend names) (UX-03). | PR review |
| 12 | Use the real logo (`/images/06-TripIt-Logo.png`) and real TripIt photos only (UX-05, UX-06). | `Logo` component |
| 13 | Private routes are `noindex`: `/sign-in`, `/sign-up`, `/forgot-password`, `/book`, `/booking`, `/pay`, `/my`, `/sign`. Already handled by `src/app/(family)/layout.tsx` and `src/app/robots.ts`. | Route group layout |
| 14 | Never commit secrets. Only `.env.example` is committed (ENG-05). | `.gitignore` |

---

## 2. Coding conventions

### Stack

Next.js 16 App Router, React 19, TypeScript `strict`, Tailwind CSS 4, TanStack Query, Zustand, Zod, Motion, `lucide-react`.

### Commands

```powershell
npm run dev          # next dev (http://localhost:3000)
npm run dev:webpack  # fallback if Turbopack misbehaves on your machine
npm run typecheck    # tsc --noEmit
npm run lint         # eslint (includes golden-rule checks)
npm run build        # production build
npm run check        # typecheck + lint + build, run before every PR
```

### Folders

```
src/
  app/
    (site)/       Dev A routes: /, /trips, /trips/[slug], /plan-a-trip, /contact, /faq
    (family)/     Dev B routes: auth, /book, /pay, /booking, /my, /sign  (noindex layout)
    layout.tsx    Root layout: fonts, metadata, QueryClientProvider, Header, Footer
    globals.css   Design tokens (Tailwind @theme)
  components/
    ui/           Shared primitives: Button, Input, Card, Badge, Sheet, Modal, Skeleton, EmptyState, ErrorState
    layout/       Header, Footer, Logo, RouteStub
    motion/       FadeIn (respects prefers-reduced-motion)
  features/
    site/         Dev A feature code (sections, hooks, components for public pages)
    family/       Dev B feature code (auth, booking, my trips, room, id upload, signing)
  lib/
    api/          The single typed API client (+ mock), errors, query keys
    format.ts     formatEgpFromPiastres, Cairo date helpers
    estimate.ts   Plan a Trip estimate calculator
    validation/   Shared Zod schemas
  stores/         Zustand: authStore, bookingDraftStore
  types/          SRS section 7 types
  config/         site nav, feature flags
```

### Rules of thumb

- **Data**: every read/write goes through `api` from `@/lib/api` (never `fetch` directly in a component). Use TanStack Query with keys from `queryKeys`.
  ```ts
  const { data, isPending, error, refetch } = useQuery({
    queryKey: queryKeys.trips.detail(slug),
    queryFn: () => api.trips.get(slug),
  });
  ```
- **Mock mode**: `NEXT_PUBLIC_USE_MOCK=true` uses `src/lib/api/mock`. If you need a new endpoint, add it to `TripItApi` (`src/lib/api/types.ts`), `httpApi` and `mockApi` in the same PR.
- **Errors**: show `getErrorMessage(error)` or `<ErrorState error={error} />`. Map `error.fields` to inline input errors. Never show raw error codes (SRS 7.3).
- **Every screen has loading, empty and error states** (`Skeleton`, `EmptyState`, `ErrorState`).
- **Styling**: Tailwind utilities from the tokens (`bg-ink`, `bg-surface-1`, `border-line`, `text-muted`, `bg-yellow text-on-yellow`, `font-display`). No hardcoded hex colors, no inline styles, no new CSS files without a reason.
- **Layout**: wrap page content in `container-page`. Add `min-w-0` to flex/grid children that hold long text. Long words/codes use `break-words` / `break-all`.
- **Components**: Server Components by default. Add `"use client"` only where you need state, effects, browser APIs, stores or TanStack Query.
- **Next 16**: `params` and `searchParams` are Promises: `const { slug } = await params;`.
- **Types**: no `any`. Reuse `src/types`. Validate form input with Zod (`src/lib/validation`).
- **Accessibility (UX-13)**: every input has a label, visible focus rings, keyboard-reachable menus and dialogs (use `Sheet` / `Modal`, they use native `<dialog>`).
- **Motion (WEB-03)**: use `motion/react` or the `FadeIn` helper. Reduced motion is handled app-wide by `<MotionConfig reducedMotion="user">` in `providers.tsx`; never branch on `useReducedMotion()` during the first render (hydration mismatch). Animate only `opacity` and `transform`.
- **Naming**: components `PascalCase.tsx`, hooks `useThing.ts`, everything else `camelCase.ts`. Route folders `kebab-case`.
- **Imports**: use the `@/` alias, not long relative paths.
- **Line endings**: LF (enforced by `.gitattributes` and `.editorconfig`). Don't reformat files you don't own.

---

## 3. PR acceptance checklist

Copy this into every PR description and tick it.

```
### What
<one line: task id + what changed, e.g. "A-03 Trips catalog (WEB-20..26)">

### Checklist
- [ ] One task, one branch, one PR. Branch is up to date with main.
- [ ] Only touches folders I own (see WORK_SPLIT.md), or shared files are listed below with a reason.
- [ ] `npm run typecheck`, `npm run lint`, `npm run build` all pass locally.
- [ ] Matches the approved design (desktop 1440 and phone 320) for this screen.
- [ ] No horizontal overflow at 320, 390, 768, 1440 (checked in DevTools).
- [ ] All inputs/selects/textareas are 16px or larger.
- [ ] Yellow surfaces use dark text. Dark only, English only.
- [ ] Spelling is "installment" everywhere.
- [ ] No "Ticket Tribe", no card fee. Prices are face prices with "Fees included".
- [ ] Money uses integer piastres + formatEgpFromPiastres. Dates in Cairo time.
- [ ] Loading, empty and error states handled.
- [ ] Works in mock mode (NEXT_PUBLIC_USE_MOCK=true).
- [ ] No Open points built (For schools page, wallet buttons stay behind flags).
- [ ] No secrets, no console.log left behind.

### Shared files touched (if any)
<file: reason>

### Screenshots
<320px and 1440px>
```
