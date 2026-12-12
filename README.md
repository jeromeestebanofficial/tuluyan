# Tuluyan

Tuluyan is a boarding-house and bedspace finder for Cabanatuan, Nueva Ecija. It uses Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Run locally

1. Install Node.js 22.18 or later and run `npm ci`.
2. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

With either Supabase variable empty, the public pages show labeled fictional listings and simulated contact buttons. The owner dashboard, rent tracker, and stats also run with fictional data. Demo edits stay in the current browser and stats label the sample view and tap counts. A configured but unreachable backend shows a load error.

- `/` searches by school or area, monthly rent, gender, and amenities.
- `/listings/sampaguita-house/` shows an example detail page in demo mode. Each listing has its own share metadata and social image.
- `/owner/` opens the dashboard or, when Supabase is configured, redirects signed-out owners to `/owner/login/`. Owners can manage houses, rooms, beds and photos and adjust each room’s vacancy.
- `/owner/tenants/` manages tenant assignments, rent terms, move-outs, monthly balances, and receipts. It opens SMS drafts and copies Taglish reminder text for Messenger conversations.
- `/owner/stats/` shows recorded listing views and contact taps, occupancy across managed beds, and rent collected this month.

Run `npm run build` and `npm exec -- next start` to serve the production build. Dynamic listings, Auth cookies, and inquiry logging require a Next.js server. Use the same `NEXT_PUBLIC_` values at build time and runtime.

## Connect Supabase

1. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the project's API URL and public anon key. Set `SITE_URL` to the site's origin for absolute canonical/share URLs and Auth callback links.
2. Apply the migrations in `supabase/migrations/` in order. The latest migration extends owner-only rent records, ties bed assignments to vacancy, and adds listing view recording.
3. Enable email/password in Supabase Auth. Under **Authentication → URL Configuration**, set the Site URL and allow the exact URL `<SITE_URL>/owner/confirm/`. If email confirmation is enabled, keep the standard confirmation template using `{{ .ConfirmationURL }}`. Sign-up uses PKCE, so the confirmation link should be opened in the browser that started sign-up. The dashboard prompts new accounts to create an owner profile.

The owner dashboard uses the signed-in user's session plus row-level security. Houses, rooms, and beds have separate publication switches. Closing room vacancy temporarily hides that room's vacant beds and preserves individual bed flags. The plus and minus controls change one eligible bed at a time, preferring published beds. An active tenant assignment takes the bed out of vacancy and a recorded move-out releases it. Confirming vacancy updates `rooms.vacancy_confirmed_at` even if the toggle stays the same. A listing uses its oldest room confirmation when every published room with beds has been confirmed. A confirmation becomes stale once more than 45 days have passed. The rent filter matches any available bed price, or any published bed price when no beds are available.

Location fields are for approximate areas and nearby landmarks. Call and SMS are available when an owner explicitly shares a public phone number. Messenger uses the public username the owner enters. Public taps record the channel and listing in `inquiry_events`. They measure taps and may include repeat clicks. Public callers cannot read the event rows. An admin can record an in-person visit with `record_house_visit`. Changing the property's name or location clears the recorded visit.

Rent uses Manila calendar dates. Due days past the end of the month fall on the last day. Expected rent includes a full month for each tenancy that overlaps it, including its move-out date. Collected rent uses the receipt date, including receipts for prior rent months. Rent terms apply when totals are calculated. Mark paid records the remaining balance for the selected month and keeps prior receipts. Move-out preserves payment history. Deletion is available for tenant records without payment records. Reminder messages are sent manually by the owner.

## Photo Storage

The migration creates the private bucket **`house-photos`** with a 2 MiB limit and MIME type `image/jpeg`. The browser re-encodes JPEG, PNG, and WebP uploads to JPEG with a maximum edge of 1,600 pixels. Storage keys have the form `<owner-id>/<house-id>/<random-uuid>.jpg`.

The policies on `storage.objects` are defined in [the migration](supabase/migrations/20261212163200_public_listings_owner_tools.sql):

- `house_photos_owner_upload` permits authenticated inserts into the owner's folder for a house they own.
- `house_photos_owner_read` and `house_photos_owner_delete` permit owners to read, sign, and remove files in their own folder.
- `house_photos_published_read` permits anonymous and authenticated reads only for objects with a published photo row under a published house. Read URLs are signed for 15 minutes. A URL signed before unpublishing may remain usable until it expires.

Use the migration to install the exact bucket and policies together. The upload form reports a Storage error when the bucket or policies are missing. Listings use a placeholder when a photo cannot be loaded from Storage.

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
```

Each script rolls back its test data and prints a PASS row. The seeded accounts are fictional role fixtures. For a login smoke test, sign up with a synthetic account in the local Auth instance and open its message in the local mailbox. Rent amounts use integer Philippine centavos for reference only. Displayed dates use Asia/Manila.
