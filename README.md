# marketplace-webapp ("Nearby")

A local marketplace app — Craigslist/Marketplace-style: post items for
sale, browse and search by category/location, message sellers, save
favorites. Next.js (App Router) + TypeScript, backed by PostgreSQL via
Prisma. Built as a learning project to pick up the standard Next.js stack,
as a companion to `jobtrack-webapp` (hand-coded Express/raw SQL) — see
`ARCHITECTURE.md` for what's reused from that project, what's deliberately
different, and why.

## Prerequisites

- Node.js 22+
- PostgreSQL (local install, e.g. via Homebrew)
- A [Cloudflare R2](https://developers.cloudflare.com/r2/) bucket with
  public access enabled, plus an R2 API token, for image uploads (only
  needed locally if you want to post listings with photos)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a local database and apply migrations:
   ```bash
   createdb marketplace_dev
   npx prisma migrate deploy
   ```
3. Create a `.env` file in the project root (see `.env.example`):
   ```
   DATABASE_URL="postgresql://<you>@localhost:5432/marketplace_dev?schema=public"
   AUTH_SECRET="<generate with: openssl rand -base64 32>"
   R2_ACCOUNT_ID="<your Cloudflare account ID>"
   R2_ACCESS_KEY_ID="<from an R2 API token>"
   R2_SECRET_ACCESS_KEY="<from an R2 API token>"
   R2_BUCKET_NAME="<your bucket name>"
   R2_PUBLIC_URL="<the bucket's public URL, e.g. https://pub-xxxx.r2.dev>"
   ```
4. Seed some sample listings and two test users
   (`alice@example.com` / `bob@example.com`, password `password123`):
   ```bash
   npm run seed
   ```

## Running it

```bash
npm run dev
```

http://localhost:3000.

## Testing

```bash
npm test
```

Integration tests run against a separate database (`marketplace_test`) so
they never touch your dev data — create and migrate it the same way:

```bash
createdb marketplace_test
DATABASE_URL="postgresql://<you>@localhost:5432/marketplace_test?schema=public" npx prisma migrate deploy
```

Vitest loads `.env.test` for the test `DATABASE_URL` (see
`tests/setup.ts`); copy `.env.example`'s `DATABASE_URL` line into a new
`.env.test` pointed at `marketplace_test`. Tests run against one shared
database and reset it between cases, so test files are intentionally
serialized (`fileParallelism: false` in `vitest.config.mts`) rather than
run in parallel.

CI (`.github/workflows/ci.yml`) runs typecheck, lint, tests, a production
build, and the accessibility suite below on every push, against a fresh
Postgres service container.

### Accessibility

This app targets Section 508 / WCAG 2.1 AA (see `ARCHITECTURE.md`). Lint
(`npm run lint`) catches static issues via `eslint-plugin-jsx-a11y`'s
recommended ruleset. For a runtime audit of the rendered pages:

```bash
npm run build && npm run start   # a11y tests run against the production build
npm run test:a11y
```

`playwright test` starts the app itself (see `playwright.config.ts`) if
it's not already running on port 3000 — `npm run build && npm run start`
above is only needed if you want to leave it running and inspect pages
yourself alongside the test run.

## Deployment

Built for Vercel: push to a GitHub repo, import it in Vercel, set
`DATABASE_URL` (e.g. [Neon](https://neon.tech)), `AUTH_SECRET`, and the
five `R2_*` variables from `.env.example` as environment variables, and
run `npx prisma migrate deploy` against the production database before or
during your first deploy. Nothing in the app code is Vercel-specific;
images live in Cloudflare R2 behind a single storage module
(`src/lib/storage.ts`) — see `ARCHITECTURE.md`.

## What's out of scope (for now)

Payments, real-time (websocket) chat, geocoding/maps, image moderation, an
admin panel — see `ARCHITECTURE.md` for why these were deliberately left
for a later pass.
