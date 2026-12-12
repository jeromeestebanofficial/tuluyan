# Tuluyan

Tuluyan is a boarding-house and bedspace finder for Cabanatuan, Philippines. The app is a static demo built with Next.js App Router, TypeScript, and Tailwind CSS. All listings, admin visits, tenants, and rent records are fictional. Search filters and vacancy adjustments run in the browser. Vacancy changes reset on reload. Contact buttons show a demo message.

## Setup

1. Install Node.js 22 or later and npm.
2. Run `npm ci` from the repository root.
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

The demo pages use the fictional fixtures in `lib/mock-data.ts` and build with no Supabase credentials. For future integration, the typed client in `src/lib/supabase.ts` returns a client when both values in `.env.example` are set, or `null` otherwise. Use the project's public anon key.

## Pages

- `/` — Search mock listings by school, monthly budget, and gender.
- `/listings/sampaguita-house` — Example listing detail. Open the other listings from search.
- `/owner` — Owner dashboard with demo vacancies, tenant rent status, and monthly totals.

## Checks

```sh
npm run typecheck
npm run lint
npm run format:check
npm run build
```

Pull requests run these checks in GitHub Actions. Prettier covers `src/` and `.github/workflows/`. Run `npm run format` to apply it there.

The build exports static files to `out/`. Serve that directory with a static file server to view the production build. See [AGENTS.md](AGENTS.md) for contributor rules.

## Local database

Run `supabase start` with the Supabase CLI and Docker from the repository root to start a local database. To reapply the append-only migrations and load the fictional seed fixtures, run `supabase db reset --local`. This resets the local database. Get its DB URL from `supabase status` and use it as `LOCAL_SUPABASE_DB_URL` in the policy check.

```sh
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/rls-checks.sql
```

The script raises an error on any failed assertion. Expect `PASS: Tuluyan RLS checks` after it rolls back its test changes. It exercises anonymous publication rules, cross-owner tenant and payment reads and writes, and admin permissions. The seeded account records are fixtures for role simulation.

Rent amounts use integer Philippine centavos and represent reference records. Business dates use Manila calendar days, and `rent_month` is the first day of the month. Render event timestamps in `Asia/Manila`. Exact addresses and owner phone numbers have no fields in the catalog.

For real Auth accounts, a trusted database operator can assign `admin` in `public.profiles`. The admin records a visit through `record_house_visit` after visiting in person. Changing the property's name or location clears its recorded visit. Owners manage their own tenant, payment, and inquiry records. Admin access covers house review and visit recording.
