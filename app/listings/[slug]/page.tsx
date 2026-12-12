import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  Check,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListingView } from "../../../components/listing-view";
import { vacancyLabel } from "../../../lib/vacancy";
import { ContactButtons } from "../../../components/contact-buttons";
import {
  Confirmation,
  ListingPhoto,
  VerifiedBadge,
} from "../../../components/listing-parts";
import { formatPrice } from "../../../lib/listings";
import {
  getPublicListing,
  listingTimestamp,
} from "../../../src/lib/public-listings";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props) {
  const listing = await getPublicListing((await params).slug);
  if (!listing) return { title: "Listing unavailable" };

  const title = listing.id ? listing.name : `${listing.name} (Demo)`;
  const description =
    `${listing.id ? "" : "Fictional demo listing. "}${listing.description}`.slice(
      0,
      200,
    );
  const url = `/listings/${listing.slug}/`;
  const images = [
    { url: `${url}social/`, width: 1200, height: 630, alt: title },
  ];
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
    robots: listing.id ? undefined : { index: false, follow: false },
  };
}

export default async function ListingPage({ params }: Props) {
  const { slug } = await params;
  const listing = await getPublicListing(slug);
  if (!listing) notFound();
  const now = listingTimestamp();

  return (
    <div className="shell inner-page">
      <Link href="/" className="back-link">
        <ArrowLeft size={17} aria-hidden="true" /> Balik sa search
      </Link>
      {listing.id && <ListingView id={listing.id} />}
      {!listing.id && (
        <p className="demo-banner">Demo lang · Fictional ang listing na ito.</p>
      )}
      <div className="detail-layout">
        <div className="grid min-w-0 gap-5">
          <div className="detail-photo">
            <ListingPhoto photo={listing.photos?.[0]} theme={listing.theme} />
          </div>
          {listing.photos && listing.photos.length > 1 && (
            <div className="listing-gallery">
              {listing.photos.slice(1).map((photo, index) => (
                <ListingPhoto photo={photo} theme={listing.theme} key={index} />
              ))}
            </div>
          )}
          <section
            className="panel section-panel detail-intro"
            aria-labelledby="detail-title"
          >
            <div className="flex flex-wrap items-center gap-2">
              {listing.adminVisited && <VerifiedBadge />}
              <span className="pill neutral">{listing.gender}</span>
            </div>
            <h1 id="detail-title" className="mt-3">
              {listing.name}
            </h1>
            <p className="mt-2 flex items-start gap-2">
              <MapPin
                size={18}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />{" "}
              Brgy. {listing.barangay}, {listing.city} · {listing.landmark}
            </p>
            <p className="muted mt-3">{listing.school}</p>
            <p className="muted mt-4">{listing.description}</p>
          </section>
          <section
            className="panel section-panel"
            aria-labelledby="amenities-title"
          >
            <h2 id="amenities-title">Amenities</h2>
            {!listing.amenities.length && (
              <p className="muted mt-2">Walang nakalistang amenities.</p>
            )}
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {listing.amenities.map((amenity) => (
                <li className="flex items-center gap-2" key={amenity}>
                  <Check
                    size={16}
                    className="text-[var(--green)]"
                    aria-hidden="true"
                  />{" "}
                  {amenity}
                </li>
              ))}
            </ul>
          </section>
          <section
            className="panel section-panel"
            aria-labelledby="rules-title"
          >
            <h2 id="rules-title">House rules</h2>
            {!listing.rules.length && (
              <p className="muted mt-2">Walang nakalistang house rules.</p>
            )}
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {listing.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </section>
        </div>
        <div className="grid min-w-0 content-start gap-5">
          <section
            className="panel section-panel detail-vacancy"
            aria-labelledby="vacancy-title"
          >
            <h2 id="vacancy-title">Vacancy</h2>
            <p className="price mt-2">
              {listing.price === null ? (
                <span>Walang rent na nakalagay</span>
              ) : (
                <>
                  {formatPrice(listing.price)} <span>/ buwan bawat bed</span>
                </>
              )}
            </p>
            <p className={`pill mt-3 ${listing.beds ? "vacancy" : "neutral"}`}>
              <BedDouble size={16} aria-hidden="true" />{" "}
              {vacancyLabel(listing.beds)}
            </p>
            <div className="muted mt-3 flex flex-wrap items-center gap-2 text-sm">
              <CalendarDays size={16} aria-hidden="true" />{" "}
              <Confirmation confirmed={listing.confirmed} now={now} />
            </div>
            {Boolean(listing.rooms?.length) && (
              <ul className="rooms-list">
                {listing.rooms?.map((room) => (
                  <li className="room-row" key={room.label}>
                    <div>
                      <strong>
                        {room.label} · {vacancyLabel(room.beds)}
                      </strong>
                      <div className="muted flex flex-wrap items-center gap-2 text-sm">
                        <Confirmation confirmed={room.confirmed} now={now} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="safety-note" aria-labelledby="safety-title">
            <ShieldAlert size={22} className="shrink-0" aria-hidden="true" />
            <div>
              <h2 id="safety-title">Ingat sa scam</h2>
              <p>
                Bisitahin muna ang lugar at kilalanin ang owner o caretaker bago
                magbayad. Huwag magpadala ng reservation fee sa taong hindi mo
                pa nakikilala.
              </p>
            </div>
          </section>
          <section
            className="panel section-panel detail-contact"
            id="contact"
            aria-labelledby="contact-title"
          >
            <h2 id="contact-title">Contact owner</h2>
            <ContactButtons
              id={listing.id}
              messenger={listing.messenger}
              phone={listing.phone}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
