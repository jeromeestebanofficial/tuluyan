"use client";

import { Copy } from "./language";
import {
  ArrowRight,
  BadgeCheck,
  Filter,
  Wallet,
  BedDouble,
  CalendarDays,
  MapPin,
  Search,
} from "./solar-icons";
import Link from "next/link";
import { addDays } from "../lib/booking";
import { useRef, useState } from "react";
import {
  emptyFilters,
  filterListings,
  formatPrice,
  genderLabels,
  type Listing,
} from "../lib/listings";
import { SchoolPicker } from "./school-picker";
import { AmenityIcon } from "./amenity-icon";
import dynamic from "next/dynamic";
import { AreaMap } from "./listing-map";
import { SaveListing, useSavedListings } from "./saved-listings";
import { useLanguage } from "./language";
import { distanceKm, type Point } from "../lib/map";
import {
  Confirmation,
  ListingPhoto,
  VacancyText,
  VerifiedBadge,
} from "./listing-parts";

const LocationPicker = dynamic(
  () => import("./location-picker").then((module) => module.LocationPicker),
  {
    loading: () => (
      <div
        className="skeleton-block filter-amenities"
        style={{ minHeight: 44 }}
        aria-busy="true"
      />
    ),
  },
);

export function ListingSearch({
  listings,
  now,
  today,
  favorites = false,
}: {
  listings: Listing[];
  now: number;
  today: string;
  favorites?: boolean;
}) {
  const { t } = useLanguage();
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("");
  const [moveIn, setMoveIn] = useState("");
  const [date, setDate] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [view, setView] = useState<"all" | "saved" | "recent">("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [nearMe, setNearMe] = useState<Point>();
  const [geoStatus, setGeoStatus] = useState<"pending" | "error">();
  const { saved, recent } = useSavedListings();
  const selected = favorites || view === "saved" ? saved : recent;
  const matches = filterListings(listings, filters);
  const results =
    view === "all" && !favorites
      ? matches
      : selected.flatMap((slug) =>
          matches.filter((listing) => listing.slug === slug),
        );
  const distance = (point: Point | undefined) =>
    point && nearMe ? distanceKm(nearMe, point) : Infinity;
  const ordered = nearMe
    ? [...results].sort((a, b) => distance(a.point) - distance(b.point))
    : results;
  const options = (values: string[]) =>
    Array.from(new Set(values.filter(Boolean))).sort((a, b) =>
      a.localeCompare(b),
    );
  const amenities = options(listings.flatMap((listing) => listing.amenities));
  const schools = options(listings.map((listing) => listing.school));
  const areas = options(
    listings.flatMap((listing) => [listing.barangay, listing.city]),
  );
  const hasFilters = Boolean(
    filters.schoolArea ||
    filters.min ||
    filters.max ||
    filters.gender ||
    filters.amenities.length ||
    filters.keyword ||
    filters.nearby ||
    filters.vacancy ||
    filters.verified ||
    date ||
    filters.location.region,
  );

  function locate() {
    if (nearMe) {
      setNearMe(undefined);
      return;
    }
    if (!navigator.geolocation) {
      setGeoStatus("error");
      return;
    }
    setGeoStatus("pending");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setGeoStatus(undefined);
        setNearMe({ lat: coords.latitude, lng: coords.longitude });
      },
      () => setGeoStatus("error"),
      { timeout: 10000, maximumAge: 60000 },
    );
  }

  function scrollToResults() {
    requestAnimationFrame(() => {
      resultsHeading.current?.focus({ preventScroll: true });
      resultsHeading.current?.scrollIntoView({ block: "start" });
    });
  }

  function clear() {
    setFilters(emptyFilters);
    setDestination("");
    setBudget("");
    setMoveIn("");
    setDate("");
    setView("all");
  }

  return (
    <>
      {!favorites && (
        <>
          <section
            className="discovery-hero"
            id="search"
            aria-labelledby="home-title"
          >
            <div className="discovery-hero-content">
              <h1 id="home-title">
                {t(
                  "Humanap ng bedspace malapit sa school.",
                  "Find a bedspace near your school.",
                )}
              </h1>
              <p>
                {t(
                  "Ihambing ang renta at bakante, at direktang makipag-usap sa owner.",
                  "Compare rent and vacancies, and speak directly with the owner.",
                )}
              </p>
            </div>
            <form
              className="hero-search"
              onSubmit={(event) => {
                event.preventDefault();
                setFilters({
                  ...filters,
                  keyword: destination,
                  schoolArea: "",
                  max: budget,
                });
                setDate(moveIn);
                setView("all");
                scrollToResults();
              }}
            >
              <label>
                <MapPin size={21} aria-hidden="true" />
                <span>
                  <strong>{t("School o lungsod", "School or city")}</strong>
                  <input
                    type="search"
                    value={destination}
                    onChange={(event) => setDestination(event.target.value)}
                    placeholder={t(
                      "Hal. NEUST o Cabanatuan",
                      "e.g. NEUST or Cabanatuan",
                    )}
                    list="destinations"
                    maxLength={100}
                  />
                </span>
              </label>
              <datalist id="destinations">
                {[...new Set([...schools, ...areas])].map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
              <label>
                <CalendarDays size={21} aria-hidden="true" />
                <span>
                  <strong>{t("Petsa ng paglipat", "Move-in date")}</strong>
                  <input
                    type="date"
                    min={today}
                    max={addDays(today, 365)}
                    value={moveIn}
                    onChange={(event) => setMoveIn(event.target.value)}
                  />
                </span>
              </label>
              <label>
                <Wallet size={21} aria-hidden="true" />
                <span>
                  <strong>{t("Badyet bawat buwan", "Monthly budget")}</strong>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value)}
                    placeholder={t("Max ₱", "Max ₱")}
                  />
                </span>
              </label>
              <button className="button button-primary" type="submit">
                <Search size={20} aria-hidden="true" />{" "}
                {t("Maghanap", "Search")}
              </button>
            </form>
          </section>
          <SchoolPicker
            listings={listings}
            school={filters.schoolArea}
            onChange={(schoolArea) => {
              setFilters({ ...filters, schoolArea, keyword: "" });
              setDestination(schoolArea);
              setView("all");
              scrollToResults();
            }}
          />
        </>
      )}
      <section className="results" aria-labelledby="results-title">
        <div className="section-head">
          <div>
            <h2 tabIndex={-1} id="results-title" ref={resultsHeading}>
              {favorites
                ? t("Mga paborito", "Favorites")
                : t("Mga bedspace", "Explore bedspaces")}
            </h2>
            <p role="status" aria-live="polite">
              {results.length} {results.length === 1 ? "listing" : "listings"}
              {filters.schoolArea ? ` · ${filters.schoolArea}` : ""}
            </p>
          </div>
          <button
            type="button"
            className="button button-outline"
            aria-pressed={showMap}
            onClick={() => setShowMap(!showMap)}
          >
            <MapPin size={17} aria-hidden="true" />
            {showMap ? t("Listahan", "List") : t("Mapa", "Map")}
          </button>
        </div>
        {date && (
          <p className="search-date muted" role="status">
            {t(
              `Paglipat: ${date}. Tingnan ang availability sa reservation calendar.`,
              `Move-in: ${date}. Check availability in the reservation calendar.`,
            )}
          </p>
        )}
        {!favorites && (
          <div className="search-bar">
            <div
              className="search-chips"
              role="group"
              aria-label={t("Mga mabilisang filter", "Quick filters")}
            >
              <button
                type="button"
                className="button button-outline"
                aria-pressed={filters.vacancy === "open"}
                onClick={() =>
                  setFilters({
                    ...filters,
                    vacancy: filters.vacancy === "open" ? "" : "open",
                  })
                }
              >
                <BedDouble size={18} aria-hidden="true" />
                {t("May bakante", "Vacancies")}
              </button>
              <button
                type="button"
                className="button button-outline"
                aria-pressed={filters.amenities.includes("Wi-Fi")}
                onClick={() =>
                  setFilters({
                    ...filters,
                    amenities: filters.amenities.includes("Wi-Fi")
                      ? filters.amenities.filter((item) => item !== "Wi-Fi")
                      : [...filters.amenities, "Wi-Fi"],
                  })
                }
              >
                <AmenityIcon value="Wi-Fi" />
                Wi-Fi
              </button>
              <button
                type="button"
                className="button button-outline"
                aria-pressed={filters.verified}
                onClick={() =>
                  setFilters({ ...filters, verified: !filters.verified })
                }
              >
                <BadgeCheck size={18} aria-hidden="true" /> {t("Verified")}
              </button>
              <button
                type="button"
                className="button button-outline"
                aria-pressed={view === "recent"}
                onClick={() => setView(view === "recent" ? "all" : "recent")}
              >
                {t("Kamakailang tiningnan", "Recently viewed")}
              </button>
              <button
                type="button"
                className="button button-outline"
                aria-pressed={view === "saved"}
                onClick={() => setView(view === "saved" ? "all" : "saved")}
              >
                {t("Mga naka-save", "Saved")}
              </button>
              <button
                className="button button-outline"
                disabled={geoStatus === "pending"}
                onClick={locate}
                aria-pressed={Boolean(nearMe)}
              >
                {geoStatus === "pending"
                  ? t("Kinukuha ang lokasyon…", "Getting location…")
                  : t("Malapit sa akin", "Near me")}
              </button>
            </div>
            <details
              className="filter-details"
              onToggle={(event) => setFiltersOpen(event.currentTarget.open)}
            >
              <summary>
                <Filter size={17} aria-hidden="true" />{" "}
                {t("Mga filter", "Filters")}
                {hasFilters && " •"}
              </summary>
              <div className="filters">
                {filtersOpen && (
                  <LocationPicker
                    value={filters.location}
                    onChange={(location) =>
                      setFilters({ ...filters, location })
                    }
                  />
                )}
                <label>
                  {t(
                    "Malapit sa school o landmark",
                    "Near a school or landmark",
                  )}
                  <input
                    value={filters.nearby}
                    onChange={(event) =>
                      setFilters({ ...filters, nearby: event.target.value })
                    }
                  />
                </label>
                <label>
                  {t("Availability")}
                  <select
                    value={filters.vacancy}
                    onChange={(event) =>
                      setFilters({ ...filters, vacancy: event.target.value })
                    }
                  >
                    <option value="">{t("Lahat ng listings")}</option>
                    <option value="open">
                      {t("May bakante", "Vacancies available")}
                    </option>
                    <option value="full">{t("Full", "Full")}</option>
                  </select>
                </label>
                <label>
                  <Copy text={"School o area"} />
                  <select
                    value={filters.schoolArea}
                    onChange={(event) =>
                      setFilters({ ...filters, schoolArea: event.target.value })
                    }
                  >
                    <option value="">
                      <Copy text={"Lahat ng school at area"} />
                    </option>
                    <optgroup label="Mga school">
                      {schools.map((school) => (
                        <option key={school}>{school}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Mga area">
                      {areas.map((area) => (
                        <option key={area}>{area}</option>
                      ))}
                    </optgroup>
                  </select>
                </label>
                <label>
                  <Copy text={"Min rent (₱)"} />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder={t("Walang minimum")}
                    value={filters.min}
                    onChange={(event) =>
                      setFilters({ ...filters, min: event.target.value })
                    }
                  />
                </label>
                <label>
                  <Copy text={"Max rent (₱)"} />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder={t("Walang maximum")}
                    value={filters.max}
                    onChange={(event) => {
                      setBudget(event.target.value);
                      setFilters({ ...filters, max: event.target.value });
                    }}
                  />
                </label>
                <label>
                  <Copy text={"Gender"} />
                  <select
                    value={filters.gender}
                    onChange={(event) =>
                      setFilters({ ...filters, gender: event.target.value })
                    }
                  >
                    <option value="">
                      <Copy text={"Lahat ng listings"} />
                    </option>
                    {Object.values(genderLabels).map((gender) => (
                      <option key={gender} value={gender}>
                        {t(gender)}
                      </option>
                    ))}
                  </select>
                </label>
                {amenities.length > 0 && (
                  <fieldset className="filter-amenities">
                    <legend>Amenities</legend>
                    <div className="flex flex-wrap gap-2">
                      {amenities.map((amenity) => (
                        <label className="amenity-choice" key={amenity}>
                          <input
                            type="checkbox"
                            checked={filters.amenities.includes(amenity)}
                            onChange={(event) =>
                              setFilters({
                                ...filters,
                                amenities: event.target.checked
                                  ? [...filters.amenities, amenity]
                                  : filters.amenities.filter(
                                      (item) => item !== amenity,
                                    ),
                              })
                            }
                          />{" "}
                          <AmenityIcon value={amenity} /> {t(amenity)}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                <button
                  className="button button-outline clear-filters"
                  type="button"
                  disabled={!hasFilters}
                  onClick={clear}
                >
                  <Copy text={"I-clear ang filters"} />
                </button>
                {filters.min &&
                  filters.max &&
                  Number(filters.min) > Number(filters.max) && (
                    <p className="filter-amenities" role="status">
                      <Copy
                        text={
                          "Dapat mas mataas o katumbas ng minimum ang maximum rent."
                        }
                      />
                    </p>
                  )}
              </div>
            </details>
          </div>
        )}
        {geoStatus === "error" && (
          <p className="muted" role="status">
            {t(
              "Hindi makuha ang lokasyon. I-check ang browser permission.",
              "Could not get your location. Check your browser permissions.",
            )}
          </p>
        )}
        {nearMe && (
          <p className="muted">
            {t(
              "Naka-sort ayon sa approximate na layo. Nasa dulo ang walang pin.",
              "Sorted by approximate distance. Listings without a pin are last.",
            )}
          </p>
        )}
        {showMap && (
          <div className="panel section-panel mb-3">
            {ordered.some((listing) => listing.point) ? (
              <AreaMap listings={ordered} />
            ) : (
              <p>
                {t(
                  "Walang approximate pin sa mga resultang ito.",
                  "These results have no approximate pins yet.",
                )}
              </p>
            )}
          </div>
        )}
        {results.length ? (
          <div
            className="listing-grid results-enter"
            key={`${filters.schoolArea}-${view}`}
          >
            {ordered.map((listing) => (
              <article className="listing-card panel" key={listing.slug}>
                <Link
                  href={`/listings/${listing.slug}/${date ? `?date=${date}` : ""}`}
                  className="listing-photo"
                  aria-label={listing.name}
                >
                  <ListingPhoto
                    photo={listing.photos?.[0]}
                    theme={listing.theme}
                  />
                  {listing.adminVisited && <VerifiedBadge demo={!listing.id} />}
                </Link>
                <SaveListing slug={listing.slug} compact />
                <div className="card-body">
                  <h3>
                    <Link
                      className="listing-title-link"
                      href={`/listings/${listing.slug}/${date ? `?date=${date}` : ""}`}
                    >
                      {listing.name}
                    </Link>
                  </h3>
                  <p className="card-location">
                    <MapPin size={16} aria-hidden="true" />
                    <span>
                      {[listing.barangay, listing.city]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      <span className="block muted">{listing.landmark}</span>
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`pill ${listing.beds ? "vacancy" : "neutral"}`}
                    >
                      <BedDouble size={15} aria-hidden="true" />{" "}
                      <VacancyText count={listing.beds} />
                    </span>
                    <span className="pill neutral">{t(listing.gender)}</span>
                    {listing.hasPanorama && (
                      <span className="pill neutral">360°</span>
                    )}
                    {nearMe && listing.point && (
                      <span className="pill neutral">
                        ~{distance(listing.point).toFixed(1)} km
                      </span>
                    )}
                  </div>
                  <p className="price">
                    {listing.price === null ? (
                      <span>
                        <Copy text={"Walang rent na nakalagay"} />
                      </span>
                    ) : (
                      <>
                        {formatPrice(listing.price)}{" "}
                        <span>
                          <Copy text={"/ buwan"} />
                        </span>
                      </>
                    )}
                  </p>

                  <div className="card-bottom">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <CalendarDays size={15} aria-hidden="true" />
                      <Confirmation confirmed={listing.confirmed} now={now} />
                    </div>
                    <span className="card-arrow">
                      <ArrowRight size={18} aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="panel empty-state">
            <Search size={24} aria-hidden="true" />
            <h3>
              {hasFilters
                ? t("Walang tugma sa filters")
                : favorites || view === "saved"
                  ? t(
                      "Wala ka pang naka-save.",
                      "You haven’t saved any listings yet.",
                    )
                  : view === "recent"
                    ? t(
                        "Wala ka pang natitingnang listing.",
                        "You haven’t viewed any listings yet.",
                      )
                    : t("Wala pang listings")}
            </h3>
            <p className="muted">
              {hasFilters
                ? t(
                    "Subukang luwagan ang budget, petsa, o ibang filters.",
                    "Try widening your budget, date, or other filters.",
                  )
                : t(
                    "Maghanap ayon sa school o lungsod para makakita ng mga bedspace.",
                    "Search by school or city to find bedspaces.",
                  )}
            </p>
            {hasFilters || view !== "all" ? (
              <button
                type="button"
                className="button button-primary"
                onClick={clear}
              >
                {hasFilters
                  ? t("I-clear ang filters")
                  : t("Tingnan lahat", "View all listings")}
              </button>
            ) : favorites ? (
              <Link href="/#search" className="button button-primary">
                {t("Maghanap ng bedspace", "Find a bedspace")}
              </Link>
            ) : null}
          </div>
        )}
      </section>
    </>
  );
}
