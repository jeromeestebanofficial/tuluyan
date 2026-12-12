import { ArrowLeft, BedDouble, CalendarDays, Check, MapPin, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactButtons } from "../../../components/contact-buttons";
import { RoomPlaceholder, VerifiedBadge } from "../../../components/listing-parts";
import { formatDate, formatPrice, listings } from "../../../lib/mock-data";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return listings.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const listing = listings.find((item) => item.slug === slug);
  return { title: listing?.name ?? "Listing" };
}

export default async function ListingPage({ params }: Props) {
  const { slug } = await params;
  const listing = listings.find((item) => item.slug === slug);
  if (!listing) notFound();

  return (
    <div className="shell inner-page">
      <Link href="/" className="back-link"><ArrowLeft size={17} aria-hidden="true" /> Back to search</Link>
      <div className="detail-layout">
        <div className="grid min-w-0 gap-5">
          <div className="detail-photo"><RoomPlaceholder theme={listing.theme} /></div>
          <section className="panel section-panel detail-intro" aria-labelledby="detail-title">
            <div className="flex flex-wrap items-center gap-2">
              {listing.adminVisited && <VerifiedBadge />}
              <span className="pill neutral">{listing.gender}</span>
            </div>
            <h1 id="detail-title" className="mt-3">{listing.name}</h1>
            <p className="mt-2 flex items-start gap-2"><MapPin size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> Brgy. {listing.barangay} · {listing.landmark}</p>
            <p className="muted mt-4">{listing.description}</p>
          </section>
          <section className="panel section-panel" aria-labelledby="amenities-title">
            <h2 id="amenities-title">Amenities</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {listing.amenities.map((amenity) => <li className="flex items-center gap-2" key={amenity}><Check size={16} className="text-[var(--green)]" aria-hidden="true" /> {amenity}</li>)}
            </ul>
          </section>
          <section className="panel section-panel" aria-labelledby="rules-title">
            <h2 id="rules-title">House rules</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">{listing.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          </section>
        </div>
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel section-panel detail-vacancy" aria-labelledby="vacancy-title">
            <h2 id="vacancy-title">Vacancy</h2>
            <p className="price mt-2">{formatPrice(listing.price)} <span>/ month per bed</span></p>
            <p className="pill vacancy mt-3"><BedDouble size={16} aria-hidden="true" /> {listing.beds} {listing.beds === 1 ? "bed" : "beds"} available</p>
            <p className="muted mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm"><CalendarDays size={16} aria-hidden="true" /> Last confirmed <time dateTime={listing.confirmed}>{formatDate(listing.confirmed)}</time></p>
          </section>
          <section className="safety-note" aria-labelledby="safety-title">
            <ShieldAlert size={22} className="shrink-0" aria-hidden="true" />
            <div>
              <h2 id="safety-title">Ingat sa scam</h2>
              <p>Visit the place and confirm who manages it before paying. Never send a reservation fee to someone you haven’t met.</p>
            </div>
          </section>
          <section className="panel section-panel detail-contact" id="contact" aria-labelledby="contact-title">
            <h2 id="contact-title">Contact owner</h2>
            <ContactButtons />
          </section>
        </div>
      </div>
    </div>
  );
}
