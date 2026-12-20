# TripIt public website

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · TanStack Query · Zustand · Zod · Motion · lucide-react

Dark only, English only. Read **[PROJECT_RULES.md](./PROJECT_RULES.md)** and **[WORK_SPLIT.md](./WORK_SPLIT.md)** before your first PR.

## Run locally (Windows PowerShell)

Requires Node.js 20.9+ (22 LTS recommended) and Git.

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000. With `NEXT_PUBLIC_USE_MOCK=true` the site runs on in-repo mock data, no backend needed.

Mock data is on by default in `npm run dev` and tests, and **off by default in production builds** (WEB-06). A demo
deploy without the API must set `NEXT_PUBLIC_USE_MOCK=true` on purpose.

If `npm run dev` gives Turbopack errors on your machine, use `npm run dev:webpack`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run dev:webpack` | Dev server with Webpack instead of Turbopack |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint with zero warnings allowed, including golden-rule checks (installment spelling, hidden partner brand, no white on yellow, no `any`) |
| `npm test` | Vitest unit tests (money, estimate, states, school gate, revalidate signature, API contract, golden rules) |
| `npm run test:e2e` | Playwright: no overflow at 320/390/768/1024/1440, 16px inputs, axe, SEO, main flows. Build with `NEXT_PUBLIC_USE_MOCK=true` first and run `npx playwright install chromium` once |
| `npm run build` | Production build |
| `npm run check` | typecheck + lint + unit tests + build, run before every PR |

How the Dev A part of the codebase fits together: **[DEV_A_ARCHITECTURE_REPORT.md](./DEV_A_ARCHITECTURE_REPORT.md)**.

## Mock data cheat sheet

| What | Value |
| --- | --- |
| School code that unlocks the school-only Fayoum trip | `RIVERSIDE27` |
| Trip states | `fayoum-desert-escape` (open, school), `sokhna-sea-days` (open), `ras-sudr-seniors` (closing soon), `galala-weekend` (closed), `sokhna-yacht-weekend` (sold out) |
| Sign in | any email/phone + any 8+ char password (`wrongpass` shows the wrong-password error) |
| Sign in, too many tries | `locked@example.com` |
| Sign up error | `taken@example.com` |
| Password codes (reset, phone-only setup) | any 6 digits work; `000000` wrong code, `999999` too many tries |
| Forgot password / setup code, too many tries | `locked@example.com` / `01099999999` |
| Duplicate traveller (WEB-51) | ID number `30905140100000` on Fayoum |
| Bookings | `TP-10421` (installments, ID rejected, room open), `TP-10422` (paid in full), `TP-10423` (held, awaiting guardian, overdue) |
| Room with a friend states | `MOCK_ROOM_SCENARIOS` in `src/lib/api/mock` (all 6) |
| ID upload states | `MOCK_DOCUMENT_SCENARIOS` (missing, submitted, approved, rejected) |
| Payment ids | `pay_paid`, `pay_failed`, anything else is pending |
| Guardian tokens | `demo-token` (valid), `signed-token` (already signed); WhatsApp code: any 6 digits, `000000` wrong, `999999` too many tries |
