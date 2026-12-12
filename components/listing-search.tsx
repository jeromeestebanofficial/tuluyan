"use client";

import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  MapPin,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  emptyFilters,
  filterListings,
  formatPrice,
  genderLabels,
  type Listing,
} from "../lib/listings";
import { vacancyLabel } from "../lib/vacancy";
import { Confirmation, ListingPhoto, VerifiedBadge } from "./listing-parts";

export function ListingSearch({
  listings,
  now,
}: {
  listings: Listing[];
  now: number;
}) {
  const [filters, setFilters] = useState(emptyFilters);
  const results = filterListings(listings, filters);
  const options = (values: string[]) =>
    Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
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
    filters.amenities.length,
  );

  return (
    <>
      <section className="filters panel" aria-label="Search filters">
        <label>
          School o area
          <select
            value={filters.schoolArea}
            onChange={(event) =>
              setFilters({ ...filters, schoolArea: event.target.value })
            }
          >
            <option value="">Lahat ng school at area</option>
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
          Min rent (₱)
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="Walang minimum"
            value={filters.min}
            onChange={(event) =>
              setFilters({ ...filters, min: event.target.value })
            }
          />
        </label>
        <label>
          Max rent (₱)
          <input
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="Walang maximum"
            value={filters.max}
            onChange={(event) =>
              setFilters({ ...filters, max: event.target.value })
            }
          />
        </label>
        <label>
          Gender
          <select
            value={filters.gender}
            onChange={(event) =>
              setFilters({ ...filters, gender: event.target.value })
            }
          >
            <option value="">Lahat ng listings</option>
            {Object.values(genderLabels).map((gender) => (
              <option key={gender}>{gender}</option>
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
                  {amenity}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <button
          className="button button-outline clear-filters"
          type="button"
          disabled={!hasFilters}
          onClick={() => setFilters(emptyFilters)}
        >
          I-clear ang filters
        </button>
        {filters.min &&
          filters.max &&
          Number(filters.min) > Number(filters.max) && (
            <p className="filter-amenities" role="status">
              Dapat mas mataas o katumbas ng minimum ang maximum rent.
            </p>
          )}
      </section>
      <section className="results" aria-labelledby="results-title">
        <h2 id="results-title">Mga bedspace</h2>
        <p className="muted" role="status">
          {results.length} {results.length === 1 ? "listing" : "listings"}
        </p>
        {results.length ? (
          <div className="listing-grid">
            {results.map((listing) => (
              <article className="listing-card panel" key={listing.slug}>
                <div className="listing-photo">
                  <ListingPhoto
                    photo={listing.photos?.[0]}
                    theme={listing.theme}
                  />
                  {listing.adminVisited && <VerifiedBadge demo={!listing.id} />}
                </div>
                <div className="card-body">
                  <p className="price">
                    {listing.price === null ? (
                      <span>Walang rent na nakalagay</span>
                    ) : (
                      <>
                        {formatPrice(listing.price)} <span>/ buwan</span>
                      </>
                    )}
                  </p>
                  <h3>
                    <Link href={`/listings/${listing.slug}/`}>
                      {listing.name}
                    </Link>
                  </h3>
                  <p className="card-location">
                    <MapPin size={16} aria-hidden="true" />
                    <span>
                      Brgy. {listing.barangay}{" "}
                      <span className="block muted">{listing.landmark}</span>
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={`pill ${listing.beds ? "vacancy" : "neutral"}`}
                    >
                      <BedDouble size={15} aria-hidden="true" />{" "}
                      {vacancyLabel(listing.beds)}
                    </span>
                    <span className="pill neutral">{listing.gender}</span>
                  </div>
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
              {hasFilters ? "Walang tugma sa filters" : "Wala pang listings"}
            </h3>
            {hasFilters && (
              <p className="muted">
                Subukan ang ibang area, budget, o amenities.
              </p>
            )}
          </div>
        )}
      </section>
    </>
  );
}
