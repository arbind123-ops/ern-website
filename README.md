# ERN website

The EPL Ramailo Nepal (ERN) web platform: FPL Hub with self-service paid league
registration, bilingual news, the Players Assistance Fund, and an admin Command Center.
Built from the ERN Website Rebuild PRD v1.0.

**Status: Phase 1 front end, preview build.** All data is sample data and payments are
simulated. Nothing here moves real money.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript
- Tailwind CSS 4 with the "Stadium HUD" design tokens in `src/app/globals.css`
- Fonts via `next/font` (Space Grotesk, Inter, JetBrains Mono, Mukta, Noto Sans Devanagari), self-hosted and subset

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000 -> redirects to /en or /ne
npm run build && npm start
```

Preview flows (all simulated, nothing leaves the browser):

- **Sign up** at `/en/account`: any 10-digit 97/98 number, OTP code `123456`.
- **FPL leagues** at `/en/fpl/leagues/ern-classic` and `/en/fpl/leagues/ern-survival`, each with its
  own fee. Classic: after payment the fan joins the FPL private league with one tap (FPL has no API to
  add a team; the join-check job confirms it). Survival: ERN scores it, so the entry is live as soon as
  payment is verified. In sample mode any number is a valid Team ID, IDs ending in `000` are
  "not found", and `1111111` is "already registered".
- **Supporters League squad** at `/en/supporters/register`: club admin picks the club, adds 5-12
  players (one GK, unique numbers), pays the entry fee, and the squad waits for moderator approval.
- The payment steps have a "simulate result" switch (completed / pending / failed).
- Signed-in state lives in `localStorage` (`lib/account/session.ts`) until Auth.js + Postgres replace it.

## Layout

```
src/
  app/[lang]/            every route exists under /en and /ne
    page.tsx             home
    fpl/                 hub, leagues/[slug] (register), standings/[league]
    news/                list + [slug] article with EN/NE switch
    impact/              Players Assistance Fund dashboard
    account/             sign-up (phone OTP, simulated) and My ERN
    supporters/          hub, seasons/[season], clubs/[club], register (club squad + fee)
    admin/               Command Center (preview, not yet access-controlled)
    design/              living design system
    soon/[module]        Phase 2 placeholders
  app/api/fpl/entry/[id] server-side Team ID validation
  components/hud/        design-system primitives (GlassCard, LiveChip, Countdown, StatTile, StandingsTable…)
  components/layout/     HUD bar, GW ticker, mobile dock, footer, language toggle
  lib/i18n/              en.ts / ne.ts dictionaries, NPR + Nepali-digit formatting, Nepal Time dates
  lib/fpl/client.ts      FPL API client (server-only, timeout + sample fallback)
  lib/payments/          Khalti KPG-2 and eSewa ePay v2 adapters + mock checkout
  lib/data/              SAMPLE data (replace with Postgres/CMS)
  proxy.ts               locale redirect
```

## What's mocked, and what's next for Phase 1

| Area | Now | Next |
| --- | --- | --- |
| Payments | `lib/payments/mock.ts` in the browser | Server action creates Order, hands off to Khalti/eSewa, verifies server-side before releasing the code |
| FPL data | sample entries and standings | Sync job writing StandingSnapshot every 10 min in live GWs, CSV fallback |
| Content | `lib/data/news.ts` | Sanity CMS with linked EN/NE documents |
| Accounts | none | Auth.js with phone OTP (Nepali SMS provider), email magic link |
| Admin | open preview page | RBAC + 2FA, real reconciliation and audit log |
| Database | none | PostgreSQL + Prisma, money as integer paisa |

Placeholders to replace: the shield logo (`components/hud/Logo.tsx`), brand hues (match ERN's
logo and jerseys), Khalti/eSewa official marks, and a proofread of the Nepali copy.
