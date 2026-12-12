# Tuluyan

Tuluyan is a boarding-house and bedspace finder for Cabanatuan, Philippines. Task 1 is a static demo built with Next.js App Router, TypeScript, and Tailwind CSS. All listings, admin visits, tenants, and rent records are fictional. Search filters and vacancy adjustments run in the browser. Vacancy changes reset on reload. Contact buttons show a demo message.

## Setup

1. Install Node.js 20.9 or later and npm.
2. Run `npm ci` from the repository root.
3. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

The app needs no environment variables. `.env.example` documents two empty placeholders for possible future use.

## Pages

- `/` — Search mock listings by school, monthly budget, and gender.
- `/listings/sampaguita-house` — Example listing detail. Open the other listings from search.
- `/owner` — Owner dashboard with demo vacancies, tenant rent status, and monthly totals.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
```

The build exports static files to `out/`. Serve that directory with a static file server to view the production build. See [AGENTS.md](AGENTS.md) for contributor rules.
