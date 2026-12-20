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

If `npm run dev` gives Turbopack errors on your machine, use `npm run dev:webpack`.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run dev:webpack` | Dev server with Webpack instead of Turbopack |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint, including golden-rule checks (installment spelling, no Ticket Tribe, no white on yellow) |
| `npm run build` | Production build |
| `npm run check` | typecheck + lint + build, run before every PR |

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
