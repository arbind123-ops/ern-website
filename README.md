# ERN website

The EPL Ramailo Nepal (ERN) web platform: FPL Hub with self-service paid league
registration, bilingual news, the Players Assistance Fund, and an admin Command Center.
Built from the ERN Website Rebuild PRD v1.0.

**Status: Phase 1 MVP, with database, auth and payments wired.** Payments run through a built-in
test gateway until `PAYMENTS_MODE=live` and real Khalti/eSewa keys are set. News, standings and the
Supporters League Season 1 archive are still sample data.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript
- Tailwind CSS 4 with the "Stadium HUD" design tokens in `src/app/globals.css`
- PostgreSQL + Prisma 7 (`@prisma/adapter-pg`), money stored as integer paisa
- Phone OTP sign-in (Sparrow SMS), httpOnly session cookie, role-based admin
- Khalti KPG-2 and eSewa ePay v2, verified server-side before anything is released
- Vitest for unit tests

## Run it

```bash
npm install                      # also runs prisma generate
cp .env.example .env             # fill AUTH_SECRET, ADMIN_PHONES, CRON_SECRET
# a local Postgres, e.g.: createuser ern -P && createdb -O ern ern
npm run db:migrate               # applies prisma/migrations
npm run db:seed                  # season, the two FPL leagues, 8 clubs, Supporters seasons
npm run dev                      # http://localhost:3000 -> /en or /ne
npm test                         # unit tests
```

Try it locally (test gateway, no real money):

- **Sign up** at `/en/account` with a 97/98 mobile number. The OTP is printed in the server log
  (`[sms:console]`), or use `DEV_FIXED_OTP` in development. A number listed in `ADMIN_PHONES`
  becomes Super Admin.
- **FPL leagues** at `/en/fpl/leagues/ern-classic` and `/en/fpl/leagues/ern-survival`, each with its
  own fee. Payment creates an Order, hands off to the gateway, and the callback verifies it on the
  server. Classic: the fan then joins the FPL private league with one tap (FPL has no API to add a
  team) and `/api/cron/fpl-join-check` confirms it. Survival: the entry is live (JOINED) as soon as
  payment is verified. In sample FPL mode, Team IDs divisible by 1000 are "not found".
- **Supporters League squad** at `/en/supporters/register`: the club admin picks or adds a club, enters
  5-12 players (one GK, unique numbers), pays, and the squad waits for a moderator to approve it in
  `/en/admin`.
- Receipts are numbered per Nepali fiscal year: `ERN-2026/27-000001`.

Cron jobs (send `Authorization: Bearer $CRON_SECRET`):

- `GET /api/cron/fpl-join-check`: marks paid Classic entries JOINED once they appear in the FPL league.
- `GET /api/cron/survival?gw=17`: eliminates the lowest Survival score for that gameweek (idempotent).

## Going live checklist

1. Hosting with Postgres (e.g. Vercel + Neon), `npm run db:deploy` and `db:seed`.
2. `SMS_MODE=sparrow` with a Sparrow SMS token and sender id.
3. Khalti and eSewa merchant keys, then `PAYMENTS_MODE=live`.
4. Create the ERN Classic league in FPL and set `SEED_CLASSIC_FPL_LEAGUE_ID` / `SEED_CLASSIC_JOIN_CODE`.
5. `FPL_MODE=live` (the FPL API must be reachable from the host).
6. Real league and club fees in the seed or admin.

## Layout

```
src/
  app/[lang]/            every route exists under /en and /ne
    page.tsx             home
    fpl/                 hub, leagues/[slug] (register), standings/[league]
    news/                list + [slug] article with EN/NE switch
    impact/              Players Assistance Fund dashboard
    account/             phone OTP sign-up and My ERN (entries, squads, receipts)
    checkout/            [orderId] payment result, mock/ test gateway
    supporters/          hub, seasons/[season], clubs/[club], register (club squad + fee)
    admin/               Command Center (role-gated: squads, entries, payments, audit log)
    design/              living design system
    soon/[module]        Phase 2 placeholders
  app/api/fpl/entry/[id] server-side Team ID validation + duplicate check
  app/api/payments/[gateway]/callback  Khalti / eSewa / mock return URL -> verify + fulfil
  app/api/cron/          FPL join check, Survival elimination
  server/                db, auth (OTP, sessions, roles), payments (orders, receipts, fulfil), jobs
  components/hud/        design-system primitives (GlassCard, LiveChip, Countdown, StatTile, StandingsTable…)
  components/layout/     HUD bar, GW ticker, mobile dock, footer, language toggle
  lib/i18n/              en.ts / ne.ts dictionaries, NPR + Nepali-digit formatting, Nepal Time dates
  lib/fpl/client.ts      FPL API client (server-only, timeout + sample fallback)
  lib/payments/          Khalti KPG-2 and eSewa ePay v2 adapters
prisma/                  schema, migrations, seed
  lib/data/              SAMPLE data (replace with Postgres/CMS)
  proxy.ts               locale redirect
```

## What's still sample, and what's next

| Area | Now | Next |
| --- | --- | --- |
| Payments | real flow, test gateway until keys are set | Merchant keys, refunds from admin |
| FPL data | sample entries and standings | Standings sync job every 10 min in live GWs, CSV fallback |
| Content | `lib/data/news.ts`, Season 1 archive | Sanity CMS with linked EN/NE documents; real Season 1 results |
| Admin | RBAC, approvals, reconciliation, audit log | 2FA for admins, CSV exports |

Placeholders to replace: the shield logo (`components/hud/Logo.tsx`), brand hues (match ERN's
logo and jerseys), Khalti/eSewa official marks, and a proofread of the Nepali copy.
