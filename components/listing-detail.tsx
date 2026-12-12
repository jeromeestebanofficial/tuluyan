import {
  ArrowLeft,
  BedDouble,
  CalendarDays,
  MapPin,
  ShieldAlert,
} from "./solar-icons";
import Link from "next/link";
import { Copy } from "./language";
import { ListingActions } from "./listing-actions";
import { ListingLocationMap } from "./listing-map";
import { VirtualTour } from "./virtual-tour";
import { AmenityIcon } from "./amenity-icon";
import { ListingView } from "./listing-view";
import { ContactButtons } from "./contact-buttons";
import { Confirmation, VacancyText, VerifiedBadge } from "./listing-parts";
import { formatPrice, type Listing } from "../lib/listings";

export function ListingDetail({
  listing,
  now,
}: {
  listing: Listing;
  now: number;
}) {
  return (
    <div className="shell inner-page">
      <Link href="/" className="back-link">
        <ArrowLeft size={17} aria-hidden="true" />{" "}
        <Copy text={"Balik sa search"} />
      </Link>
      <ListingView id={listing.id} slug={listing.slug} />
      {!listing.id && (
        <p className="demo-banner">
          <Copy text={"Demo lang · Fictional ang listing na ito."} />
        </p>
      )}
      <div className="detail-layout">
        <div className="grid min-w-0 gap-5">
          <VirtualTour listing={listing} />
          <section
            className="panel section-panel detail-intro"
            aria-labelledby="detail-title"
          >
            <div className="flex flex-wrap items-center gap-2">
              {listing.adminVisited && <VerifiedBadge demo={!listing.id} />}
              <span className="pill neutral">
                <Copy text={listing.gender} />
              </span>
              {listing.hasPanorama && (
                <span className="pill neutral">360°</span>
              )}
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
              {[listing.barangay, listing.city, listing.landmark]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <p className="muted mt-3">{listing.school}</p>
            <p className="muted my-4">{listing.description}</p>
            <ListingActions
              id={listing.id}
              slug={listing.slug}
              name={listing.name}
            />
          </section>
          <section
            className="panel section-panel"
            aria-labelledby="amenities-title"
          >
            <h2 id="amenities-title">Amenities</h2>
            {!listing.amenities.length && (
              <p className="muted mt-2">
                <Copy text={"Walang nakalistang amenities."} />
              </p>
            )}
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {listing.amenities.map((amenity) => (
                <li className="flex items-center gap-2" key={amenity}>
                  <AmenityIcon value={amenity} />
                  {<Copy text={amenity} />}
                </li>
              ))}
            </ul>
          </section>
          {!!listing.inclusions?.length && (
            <section className="panel section-panel">
              <h2>
                <Copy text="Kasama sa rent" />
              </h2>
              <ul className="flex flex-wrap gap-2 mt-2">
                {listing.inclusions.map((item) => (
                  <li key={item} className="pill neutral">
                    <Copy text={item} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <ListingLocationMap listing={listing} />
          <section
            className="panel section-panel"
            aria-labelledby="rules-title"
          >
            <h2 id="rules-title">
              <Copy text={"House rules"} />
            </h2>
            {!listing.rules.length && (
              <p className="muted mt-2">
                <Copy text={"Walang nakalistang house rules."} />
              </p>
            )}
            <ul className="mt-3 list-disc space-y-2 pl-5">
              {listing.rules.map((rule) => (
                <li key={rule}>
                  <Copy text={rule} />
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="grid min-w-0 content-start gap-5">
          <section className="detail-primary">
            <Link
              className="button button-primary"
              href={`/listings/${listing.slug}/reserve/`}
            >
              <CalendarDays size={18} />
              <Copy text="Mag-reserve" />
            </Link>
            <a className="button button-outline" href="#contact">
              <Copy text="Magtanong sa owner" />
            </a>
          </section>
          <section
            className="panel section-panel detail-vacancy"
            aria-labelledby="vacancy-title"
          >
            <h2 id="vacancy-title">
              <Copy text={"Vacancy"} />
            </h2>
            <p className="price mt-2">
              {listing.price === null ? (
                <span>
                  <Copy text={"Walang rent na nakalagay"} />
                </span>
              ) : (
                <>
                  {formatPrice(listing.price)}{" "}
                  <span>
                    <Copy text={"/ buwan bawat bed"} />
                  </span>
                </>
              )}
            </p>
            <p className={`pill mt-3 ${listing.beds ? "vacancy" : "neutral"}`}>
              <BedDouble size={16} aria-hidden="true" />{" "}
              <VacancyText count={listing.beds} />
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
                        {room.label} · <VacancyText count={room.beds} />
                      </strong>
                      <div className="muted flex flex-wrap items-center gap-2 text-sm">
                        <Confirmation confirmed={room.confirmed} now={now} />
                      </div>
                      {!!room.bookableBeds?.length && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Link
                            className="button button-outline"
                            href={`/listings/${listing.slug}/reserve/?room=${room.id}`}
                          >
                            <Copy text="I-reserve ang room" />
                          </Link>
                          {room.bookableBeds.map((bed) => (
                            <Link
                              className="button button-outline"
                              key={bed.id}
                              href={`/listings/${listing.slug}/reserve/?room=${room.id}&bed=${bed.id}`}
                            >
                              {bed.label}
                              {bed.reserved && (
                                <>
                                  {" "}
                                  · <Copy text="Reserved" />
                                </>
                              )}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="safety-note" aria-labelledby="safety-title">
            <ShieldAlert size={22} className="shrink-0" aria-hidden="true" />
            <div>
              <h2 id="safety-title">
                <Copy text={"Ingat sa scam"} />
              </h2>
              <p>
                <Copy
                  text={
                    "Bisitahin muna ang lugar at kilalanin ang owner o caretaker bago magbayad. Huwag magpadala ng reservation fee sa taong hindi mo pa nakikilala."
                  }
                />
              </p>
            </div>
          </section>
          <section
            className="panel section-panel detail-contact"
            id="contact"
            aria-labelledby="contact-title"
          >
            <h2 id="contact-title">
              <Copy text={"Contact owner"} />
            </h2>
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
