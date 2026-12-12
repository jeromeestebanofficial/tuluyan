# Tuluyan

Tuluyan is a boarding-house and bedspace finder for the Philippines. It uses Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Run locally

1. Install Node.js 22.18 or later and run `npm ci`.
2. Run `npm run dev` and open [localhost:3000](http://localhost:3000).

With either Supabase variable empty, the public pages show labeled fictional listings and simulated contact buttons. The owner dashboard, rent tracker, stats, and admin also run with fictional data. Demo edits and recorded view and tap counts stay in the current browser. A configured but unreachable backend shows a load error.

- `/` opens with search by school or city, date, and budget, plus school destinations from published listings. The move-in date carries through to the reservation calendar, which checks availability for the selected room and stay length. Search also supports PSGC areas, landmarks, gender, vacancy, amenities, in-person verification, map view, and distance sorting.
- `/favorites/` opens the listings saved in the current browser.
- `/listings/sampaguita-house/` shows an example detail page in demo mode. Each listing has its own share metadata and social image.
- `/owner/post/` opens the three-step photo or paste → details → review and publish flow.
- `/bookings/`, `/owner/bookings/`, and `/notifications/` show the renter’s requests, the owner’s inbox, and in-app updates.
- `/owner/` opens the dashboard or, when Supabase is configured, redirects signed-out owners to `/login/`. Owners can manage houses, rooms, beds and photos and adjust each room’s vacancy.
- `/login/` and `/signup/` support Google and email with Supabase configured. Choose Student or Owner at signup. In demo mode, use a fictional `@example.test` email to try either role. The guest owner workspace remains available.
- The avatar menu includes **Admin panel** for admins. `/admin/` verifies the role on the server. In demo mode, visiting `/admin/` directly lets you try moderation against fictional data.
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
   6. [Add nationwide areas, smart publishing, and listing reports](supabase/migrations/20261212163500_nationwide_listing_tools.sql)
   7. [Add bookings, bed holds, private contacts, and notifications](supabase/migrations/20261212163600_reservations.sql)

   On an existing installation, apply migrations 6 and 7 before rolling out the app revision. Validate against a synthetic staging copy first. Migration 6 preserves location text and backfills known Cabanatuan, Nueva Ecija, Central Luzon, and matched barangay codes.

   `supabase/seed.sql` contains synthetic data for local testing. Keep production unseeded.
4. Under **Authentication → Sign In / Providers**, enable Email. In **URL Configuration**, set the Site URL to your canonical origin and allow `<SITE_URL>/owner/confirm/`. The callback can carry a reservation return query. Add the localhost callback only to the local or staging project used for testing. If confirmation is enabled, keep the standard `{{ .ConfirmationURL }}` template and open the confirmation link in the browser that began signup.
5. Enable Google in **Authentication → Sign In / Providers**. In Google Cloud, create a Web application OAuth client, add the Tuluyan origin under **Authorized JavaScript origins**, and add the Supabase callback URL shown in the provider settings (typically `https://<project-ref>.supabase.co/auth/v1/callback`) as an authorized redirect URI. Store its client ID and secret in the Supabase Google provider settings. Keep the Tuluyan callback from step 4 on the Supabase redirect allowlist. Test Google signup and email confirmation with fictional users on staging.

### Give Jerome admin access

1. Have Jerome create and confirm his Tuluyan account using the sign-in method he will use on the site.
2. In the matching Supabase project's **Authentication → Users**, copy Jerome’s user UUID. Run the following in the SQL Editor as an authorized database operator, replacing the placeholder with that UUID.

   ```sql
   insert into public.profiles (user_id, role)
   values ('<jerome-auth-user-uuid>', 'admin')
   on conflict (user_id) do update set role = excluded.role;
   ```

3. Have Jerome sign out and sign back in. He lands on `/admin/` and sees **Admin panel** in his avatar menu. Delete his row from `public.profiles` to revoke access. The app and the database verify this row for admin actions.

Student and Owner signup choices are stored in Auth user metadata for navigation. An existing owner profile continues to identify a legacy owner. New owners complete their profile from the dashboard. Admin access comes from the database role above, and existing owner and booking policies still govern data access.

The owner dashboard uses the signed-in user's session and row-level security. Houses, rooms, and beds have separate publication switches. An admin can hide a house until another admin publishes it, even if the owner sets the house to published in the meantime. An admin should record verification only after visiting in person. The ₱399 monthly plan stores its tier, paid-through date, and the latest manual GCash or cash record. It has no checkout or automatic billing.

Closing room vacancy temporarily hides the room's vacant beds and preserves individual bed flags. The plus and minus controls change one eligible bed at a time, preferring published beds. An active tenant assignment takes the bed out of vacancy and a recorded move-out releases it. Confirming vacancy updates the timestamp even if the toggle stays the same. A listing uses its oldest room confirmation when every published room with beds has been confirmed. A confirmation becomes stale after 45 days. The rent filter matches any available bed price, or any published bed price when none are available.

Location fields are for approximate areas and nearby landmarks. Call and SMS are available when an owner explicitly shares a public phone number. Messenger uses the public username the owner enters. Public taps record the channel and listing in `inquiry_events`. They measure taps and may include repeat clicks. Public callers cannot read the event rows. An admin can record an in-person visit with `record_house_visit`. Changing the property's name or location clears the recorded visit.

Rent uses Manila calendar dates. Due days past the end of the month fall on the last day. Expected rent includes a full month for each tenancy that overlaps it, including its move-out date. Collected rent uses the receipt date, including receipts for prior rent months. Rent terms apply when totals are calculated. Mark paid records the remaining balance for the selected month and keeps prior receipts. Move-out preserves payment history. Deletion is available for tenant records without payment records. Reminder messages are sent manually by the owner.

## Photo Storage

The migration creates the private bucket **`house-photos`** with a 2 MiB limit and MIME type `image/jpeg`. The browser re-encodes JPEG, PNG, and WebP uploads to JPEG with a maximum edge of 1,600 pixels (640 in demo). The 2:1 panorama path allows up to 3,072 pixels across (up to 1,600 in demo) under the same byte limit. Re-encoding strips source image metadata. Search loads one cover per listing. Images outside the lead detail photo load lazily and fall back to placeholders if the URL fails. Storage keys have the form `<owner-id>/<house-id>/<random-uuid>.jpg`.

The policies on `storage.objects` are defined in [the migration](supabase/migrations/20261212163200_public_listings_owner_tools.sql):

- `house_photos_owner_upload` permits authenticated inserts into the owner's folder for a house they own.
- `house_photos_owner_read` and `house_photos_owner_delete` permit owners to read, sign, and remove files in their own folder.
- `house_photos_published_read` permits anonymous and authenticated reads only for objects with a published photo row under a published house. Read URLs are signed for 15 minutes. A URL signed before unpublishing may remain usable until it expires.

Use the migration to install the exact bucket and policies together. In **Storage → Buckets**, verify `house-photos` is private with the limits above and the four policies are present. Keep the published-object policy wired to the public-visibility helper so it respects admin holds. The upload form reports a Storage error when the bucket or policies are missing. Listings use a placeholder when a photo cannot be loaded from Storage.

## Search, posting and reservations

- Filipino is the default. The header language chooser saves the browser preference and writes the signed-in user’s Auth profile metadata. Admin roles still come from the operator-controlled profiles table.
- The bundled PSGC snapshot contains 18 regions, 82 provinces, 1,656 cities, municipalities and Manila subdistricts, and 42,010 barangays. Metro Manila and independent areas are grouped under a regional entry because they have no province. Public maps use owner-selected points snapped to a 0.02° grid. Browser geolocation stays on the device for sorting. Map tiles load on demand. Listings without a pin continue to work with text search and an area map link.
- The paste parser runs in the browser. It shows contact hints separately and generates editable public copy. Price hints use one displayed rent per comparable published listing in the same city, with sample size. Duplicate warnings compare the owner’s recent houses by title and rent or by an exact source-photo hash. The warning can be overridden. Smart publishing uploads into a private draft, then the publish RPC commits the house, beds and photo references in one transaction. After a failed upload, retry from the same form to reuse uploaded files.
- Native share and the Messenger app depend on device support. Desktop Messenger uses a copied link. Favorites and recent history stay in the browser. Account settings explain that automated search alerts are unavailable. Listing reports contain a reason code and are visible to admins. Repeated reports of the same reason for a listing are coalesced within an hour.
- Applicants select dates, duration, occupants and a specific bed or available beds within a room. Pending requests expire after 48 hours. Opening an inbox records expiry and notifications, and attempting a decision also checks expiry. Date ranges include move-in and exclude checkout. Approval locks candidate beds and a GiST exclusion constraint rejects overlapping allocations. Cancellation releases booking holds. Occupied beds remain occupied until the rent tracker records a move-out. Public vacancy excludes beds with an upcoming hold. The anonymous calendar exposes date states without names or contact details.
- Approved applicants can see the owner’s private booking phone and directions. Public contact options still require the owner’s opt-in. Renters and owners can message on a booking and flag a dispute for admin review. On move-in, an owner can add the approved tenant and manually record deposit or advance notes in the rent tracker.
- In-app notifications keep a recipient, event kind, booking ID, creation time and read timestamp in the booking_notifications table. A future mail worker should resolve a verified Auth address on a trusted backend and deduplicate by notification ID. This release sends booking updates in-app. Payments and deposits are arranged directly with the owner.

## Data and UI licenses

| Resource | License and use |
| --- | --- |
| Motion | MIT. Spring movement for the school background. Reduced motion disables animated travel. |
| Pigeon Maps | MIT. Lazy-loaded OpenStreetMap raster map and listing clusters. |
| Pannellum | MIT. Lazy-loaded 360° viewer with a regular photo fallback. |
| Solar Bold Duotone | CC BY 4.0 by 480 Design via Iconify. Selected SVG paths are rendered as local React components in the Tuluyan accent. See the site footer. |
| PSGC snapshot | Bundled from @aivangogh/ph-address 2026.2.4 under MIT. See [the bundled license](lib/data/PSGC-LICENSE.txt). Repackaged as region, province and city tuples with barangays grouped by city. |
| OpenStreetMap | ODbL data © OpenStreetMap contributors. Standard tiles are used under the OpenStreetMap tile usage policy. |

Campus illustrations, the hero room, and fictional listing imagery are generated for Tuluyan. Listing photos in connected environments come from owners’ published uploads. Mapping and panorama viewers load on demand.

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

The unit tests cover language selection, location and listing filters, Taglish paste parsing, duplicate and price hints, favorites, coordinate snapping, booking dates, vacancy, and rent calculations. The same checks are listed in GitHub Actions. See [AGENTS.md](AGENTS.md) for contributor rules.

For database verification, run `supabase start` with the Supabase CLI and Docker. Use `supabase db reset --local` to reapply local migrations and fictional fixtures. This resets the local database. Get the database URL from `supabase status` and supply it as `LOCAL_SUPABASE_DB_URL`.

```sh
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/rls-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/public-owner-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/rent-tracker-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/admin-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/nationwide-checks.sql
psql -X -v ON_ERROR_STOP=1 "$LOCAL_SUPABASE_DB_URL" -f tests/booking-checks.sql
```

Each script rolls back its test data and prints a PASS row. The seeded accounts are fictional role fixtures. For a login smoke test, sign up with a synthetic account in the local Auth instance and open its message in the local mailbox. Rent amounts use integer Philippine centavos for reference only. Displayed dates use Asia/Manila.
