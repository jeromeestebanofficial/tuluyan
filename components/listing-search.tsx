"use client";

import { ArrowRight, BedDouble, CalendarDays, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { formatDate, formatPrice, genders, listings, schools } from "../lib/mock-data";
import { RoomPlaceholder, VerifiedBadge } from "./listing-parts";

const initialFilters = { school: "", price: "", gender: "" };

export function ListingSearch() {
  const [filters, setFilters] = useState(initialFilters);
  const results = listings.filter((listing) =>
    (!filters.school || listing.school === filters.school) &&
    (!filters.price || listing.price <= Number(filters.price)) &&
    (!filters.gender || listing.gender === filters.gender)
  );
  const hasFilters = Boolean(filters.school || filters.price || filters.gender);

  return (
    <>
      <section className="filters panel" aria-label="Search filters">
        <label>
          School
          <select value={filters.school} onChange={(event) => setFilters({ ...filters, school: event.target.value })}>
            <option value="">Any school</option>
            {schools.map((school) => <option key={school}>{school}</option>)}
          </select>
        </label>
        <label>
          Max monthly rent
          <select value={filters.price} onChange={(event) => setFilters({ ...filters, price: event.target.value })}>
            <option value="">Any price</option>
            {[2000, 2500, 3000, 3500].map((price) => <option key={price} value={price}>{formatPrice(price)}</option>)}
          </select>
        </label>
        <label>
          Gender
          <select value={filters.gender} onChange={(event) => setFilters({ ...filters, gender: event.target.value })}>
            <option value="">All listings</option>
            {genders.map((gender) => <option key={gender}>{gender}</option>)}
          </select>
        </label>
        <button className="button button-outline" type="button" disabled={!hasFilters} onClick={() => setFilters(initialFilters)}>Clear filters</button>
      </section>
      <section className="results" aria-labelledby="results-title">
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <div>
            <h2 id="results-title">Explore bedspaces</h2>
            <p className="muted" role="status">{results.length} sample {results.length === 1 ? "listing" : "listings"} in Cabanatuan</p>
          </div>
        </div>
        {results.length ? (
          <div className="listing-grid">
            {results.map((listing) => (
              <article className="listing-card panel" key={listing.slug}>
                <div className="listing-photo">
                  <RoomPlaceholder theme={listing.theme} />
                  {listing.adminVisited && <VerifiedBadge />}
                </div>
                <div className="card-body">
                  <p className="price">{formatPrice(listing.price)} <span>/ month</span></p>
                  <h3><Link href={`/listings/${listing.slug}/`}>{listing.name}</Link></h3>
                  <p className="card-location"><MapPin size={16} aria-hidden="true" /><span>Brgy. {listing.barangay} <span className="block muted">{listing.landmark}</span></span></p>
                  <div className="flex flex-wrap gap-2">
                    <span className="pill vacancy"><BedDouble size={15} aria-hidden="true" /> {listing.beds} {listing.beds === 1 ? "bed" : "beds"} available</span>
                    <span className="pill neutral">{listing.gender}</span>
                  </div>
                  <div className="card-bottom">
                    <p className="inline-flex items-center gap-1.5"><CalendarDays size={15} aria-hidden="true" /> Last confirmed <time dateTime={listing.confirmed}>{formatDate(listing.confirmed)}</time></p>
                    <span className="card-arrow"><ArrowRight size={18} aria-hidden="true" /></span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="panel empty-state">
            <Search size={24} aria-hidden="true" />
            <h3>No matching bedspaces</h3>
            <p className="muted">Try a different school, budget, or gender filter.</p>
          </div>
        )}
      </section>
    </>
  );
}
