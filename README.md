# Tuluyan

Hi, I'm Jerome Esteban. Tuluyan is my personal project: a boarding house and bedspace finder near schools in the Philippines.

**Live demo:** https://tuluyan-two.vercel.app

![Tuluyan home page](docs/screenshots/desktop-home.jpg)

## Why I built this

Finding a boarding house or bedspace near school usually means asking around, scrolling through posts, and messaging owners one by one. I built Tuluyan to make that easier — search by school or area, clear monthly pricing in pesos, and a simple way to send a booking request. I kept the experience Filipino-first, with the details students and owners actually care about.

## Features

- Search and filters by school, city/area, budget, move-in date, vacancy, amenities, and more
- Listing pages with photos, room/bedspace details, house rules, and location
- Favorites saved in the browser
- Booking requests for renters, with an inbox for owners to accept or decline
- Owner flow for posting a listing (photos, details, review, publish)
- Owner rent tracker for tenants, monthly balances, and receipts
- Owner stats for listing views, contact taps, and occupancy
- Student and owner accounts with Supabase Auth (Google and email)
- Demo mode with fictional listings when Supabase is not configured

![Listing page](docs/screenshots/desktop-detail.jpg)

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth, Storage, Row Level Security)
- Deployed on Vercel

## Roadmap

- Booking notifications
- Improved search and map experience
- More owner dashboard and rent tracking tools
- More testing and polish

## Running it locally

1. Install Node.js 22.18 or later.
2. Run `npm ci`
3. Copy `.env.example` to `.env.local` and fill in your own values (names only below — never commit real keys).
4. Run `npm run dev` and open http://localhost:3000

With the Supabase variables empty, the app runs in demo mode with fictional listings, so you can look around without any setup.

### Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SITE_URL=
TULUYAN_CONTACT_EMAIL=
```

The SQL files in `supabase/` set up the tables, policies, and demo seed data if you want to connect your own Supabase project.

## Notes

- Demo listings, owners, and reviews are fictional.
- Booking requests are requests only — there are no real payments in the app. Payment and move-in are arranged directly with the owner, outside Tuluyan.
- Feedback is welcome.

— Jerome
