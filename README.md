# Tuluyan

Tuluyan is a boarding-house and bedspace finder for Cabanatuan, Nueva Ecija. It uses Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Run locally

1. Install Node.js 22.18 or later and run `npm ci`.
2. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

With either Supabase variable empty, the public pages show labeled fictional listings and simulated contact buttons. The owner dashboard, rent tracker, stats, and admin also run with fictional data. Demo edits and recorded view and tap counts stay in the current browser. A configured but unreachable backend shows a load error.

- `/` searches by school or area, monthly rent, gender, and amenities.
- `/listings/sampaguita-house/` shows an example detail page in demo mode. Each listing has its own share metadata and social image.
- `/owner/` opens the dashboard or, when Supabase is configured, redirects signed-out owners to `/owner/login/`. Owners can manage houses, rooms, beds and photos and adjust each room’s vacancy.
- `/owner/login/` offers a browser-only demo login and sign-up with a fictional `@example.test` email when Supabase is unconfigured. The guest owner workspace remains available.
- `/admin/` checks the admin role. In demo mode, sign out of the demo owner session and use the demo admin entry button.
- `/owner/tenants/` manages tenant assignments, rent terms, move-outs, monthly balances, and receipts. It opens SMS drafts and copies Taglish reminder text for Messenger conversations.
- `/owner/stats/` shows recorded listing views and contact taps, occupancy across managed beds, and rent collected this month.

Run `npm run build` and `npm exec -- next start` to serve the production build. Dynamic listings, Auth cookies, and inquiry logging require a Next.js server. Use the same `NEXT_PUBLIC_` values at build time and runtime.

## Configure Supabase

1. In the Supabase dashboard, choose **New project**, select your organization and region, and set a strong database password. Store the password in your secret manager. This repository's migrations target PostgreSQL 15 and later.
2. Copy `.env.example` to `.env.local`. Keep the example file empty.

   | Variable | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project API URL from **Connect** or **Project Settings → API** |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project publishable key (or legacy anon key) |
   | `SITE_URL` | Canonical site origin, including `https://` for production. Use `http://localhost:3000` for local Auth. |
   | `TULUYAN_CONTACT_EMAIL` | Public operator inbox for privacy requests. Set it before launch. |

   Keep Supabase service-role/secret keys and database credentials out of app environment variables and Git.
3. In **SQL Editor**, run each file in order as the project database operator. For an existing Tuluyan database, apply only the files it has yet to run. If managing migration history with the Supabase CLI, use its migration workflow and skip manual SQL Editor execution.

   1. [Create schema](supabase/migrations/20261212163000_create_tuluyan_schema.sql)
   2. [Define RLS and admin visit verification](supabase/migrations/20261212163100_define_tuluyan_policies.sql)
   3. [Set up public and owner tools, including Photo Storage](supabase/migrations/20261212163200_public_listings_owner_tools.sql)
   4. [Add rent, vacancy, and listing stats](supabase/migrations/20261212163300_rent_tracker_vacancy_stats.sql)
   5. [Add admin moderation, plans, and aggregate inquiry stats](supabase/migrations/20261212163400_admin_launch.sql)

   `supabase/seed.sql` contains synthetic data for local testing. Keep production unseeded.
4. Under **Authentication → Sign In / Providers**, enable Email and Password. In **URL Configuration**, set the Site URL to your canonical origin and allow the exact `<SITE_URL>/owner/confirm/` URL. Add the corresponding localhost callback only when testing that project locally. If email confirmation is enabled, keep the standard `{{ .ConfirmationURL }}` template and configure your chosen email delivery. The PKCE confirmation link must open in the browser that began sign-up. Newly signed-in owners create a profile from their dashboard.
5. To grant admin access, create or invite the operator through Supabase Auth. Copy that user's UUID from **Authentication → Users**. As a database operator, insert it into `public.profiles` with `role = 'admin'` (for example `insert into public.profiles (user_id, role) values ('<auth-user-uuid>', 'admin');`). The app checks the row at `/admin/` and on every admin write. Remove that profile row to revoke the role.

The owner dashboard uses the signed-in user's session and row-level security. Houses, rooms, and beds have separate publication switches. An admin can hide a house until another admin publishes it, even if the owner sets the house to published in the meantime. An admin should record verification only after visiting in person. The ₱399 monthly plan stores its tier, paid-through date, and the latest manual GCash or cash record. It has no checkout or automatic billing.

Closing room vacancy temporarily hides the room's vacant beds and preserves individual bed flags. The plus and minus controls change one eligible bed at a time, preferring published beds. An active tenant assignment takes the bed out of vacancy and a recorded move-out releases it. Confirming vacancy updates the timestamp even if the toggle stays the same. A listing uses its oldest room confirmation when every published room with beds has been confirmed. A confirmation becomes stale after 45 days. The rent filter matches any available bed price, or any published bed price when none are available.

Location fields are for approximate areas and nearby landmarks. Call and SMS are available when an owner explicitly shares a public phone number. Messenger uses the public username the owner enters. Public taps record the channel and listing in `inquiry_events`. They measure taps and may include repeat clicks. Public callers cannot read the event rows. An admin can record an in-person visit with `record_house_visit`. Changing the property's name or location clears the recorded visit.

Rent uses Manila calendar dates. Due days past the end of the month fall on the last day. Expected rent includes a full month for each tenancy that overlaps it, including its move-out date. Collected rent uses the receipt date, including receipts for prior rent months. Rent terms apply when totals are calculated. Mark paid records the remaining balance for the selected month and keeps prior receipts. Move-out preserves payment history. Deletion is available for tenant records without payment records. Reminder messages are sent manually by the owner.

## Photo Storage

The migration creates the private bucket **`house-photos`** with a 2 MiB limit and MIME type `image/jpeg`. The browser re-encodes JPEG, PNG, and WebP uploads to JPEG with a maximum edge of 1,200 pixels (640 in demo). Search loads one cover per listing. Images outside the lead detail photo load lazily and fall back to placeholders if the URL fails. Storage keys have the form `<owner-id>/<house-id>/<random-uuid>.jpg`.

The policies on `storage.objects` are defined in [the migration](supabase/migrations/20261212163200_public_listings_owner_tools.sql):

- `house_photos_owner_upload` permits authenticated inserts into the owner's folder for a house they own.
- `house_photos_owner_read` and `house_photos_owner_delete` permit owners to read, sign, and remove files in their own folder.
- `house_photos_published_read` permits anonymous and authenticated reads only for objects with a published photo row under a published house. Read URLs are signed for 15 minutes. A URL signed before unpublishing may remain usable until it expires.

Use the migration to install the exact bucket and policies together. In **Storage → Buckets**, verify `house-photos` is private with the limits above and the four policies are present. Keep the published-object policy wired to the public-visibility helper so it respects admin holds. The upload form reports a Storage error when the bucket or policies are missing. Listings use a placeholder when a photo cannot be loaded from Storage.

## Vercel deployment guide

1. In Vercel, import the repository with the **Next.js** preset and the repository root as the project directory. Select Node.js 24 (or a supported version meeting the package requirement). Use the repository build command and its default Next.js server output.
2. Add the four values above in **Settings → Environment Variables** for Production before building. Use a separate Supabase project with synthetic data for connected previews, or leave both Supabase variables blank there for demo mode. Public Supabase values are compiled into the browser build, so rebuild after changing them.
3. Configure the launch domain in **Settings → Domains**, keep `SITE_URL` and the Supabase Auth URL configuration aligned to that origin, and deploy the approved release. Check the HTTPS redirect, `/robots.txt`, `/sitemap.xml`, privacy contact, and listing share metadata. Smoke-test Auth, public photo permissions, and the admin role with synthetic accounts in a staging environment.
4. Review the deployment logs. Keep admin and owner paths out of the sitemap. A build without Supabase credentials serves the browser demo and asks crawlers to stay out.

## Backups and exports

- Check **Supabase → Database → Backups** for the project's actual retention and recovery options. Before a schema change, export the database with your approved Supabase CLI or `pg_dump` workflow. Include Auth users where your backup workflow supports it, or document how Auth accounts will be restored so owner UUIDs still match.
- Save a separate copy of private `house-photos` objects. A database export holds photo rows and Storage metadata but does not include file bytes. Preserve the original object keys when restoring. Verify table counts, Auth references, photo links, and RLS in a separate recovery environment.
- For a limited roster or rent export, use the SQL Editor or Table Editor to export only the authorized rows and columns. Treat backups and exports as private, store them encrypted, and restrict access and retention. Keep files out of Git.
- Demo changes are only in the current browser. Clearing site data resets the fixtures. Use fictional data for all demo and test activity.

## Checks

```sh
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

The unit tests cover search filters, vacancy rules, and rent due dates and totals. The same checks are listed in GitHub Actions. See [AGENTS.md](AGENTS.md) for contributor rules.

For database verification, run `supabase start` with the Supabase CLI and Docker. Use `supabase db reset --local` to reapply local migrations and fictional fixtures. This resets the local database. Get the database URL from `supabase status` and supply it as `LOCAL_SUPABASE_DB_URL`.

```sh
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/rls-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/public-owner-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/rent-tracker-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/admin-checks.sql
```

Each script rolls back its test data and prints a PASS row. The seeded accounts are fictional role fixtures. For a login smoke test, sign up with a synthetic account in the local Auth instance and open its message in the local mailbox. Rent amounts use integer Philippine centavos for reference only. Displayed dates use Asia/Manila.
