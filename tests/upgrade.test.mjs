import assert from "node:assert/strict";
import { test } from "node:test";
import { languagePreference, resolveLanguage } from "../lib/language.ts";
import { emptyFilters, filterListings } from "../lib/listings.ts";
import {
  areaOptions,
  listingLocation,
  locationFromNames,
  validLocation,
} from "../lib/locations.ts";
import { findDuplicate, parsePost, priceHint } from "../lib/smart-listing.ts";
import { addRecent, readSlugs, toggleFavorite, toggleWaitlist } from "../lib/saved-listings.ts";
import {
  addMonths,
  bookableBeds,
  bookingPhone,
  staysOverlap,
} from "../lib/booking.ts";
import { approximatePoint, distanceKm } from "../lib/map.ts";

test("Filipino is default and a chosen language survives serialization", () => {
  assert.equal(resolveLanguage(), "fil");
  assert.equal(resolveLanguage(undefined, languagePreference("en")), "en");
  assert.equal(resolveLanguage("fil", "en"), "fil");
  assert.equal(resolveLanguage("invalid", "en"), "en");
  assert.equal(resolveLanguage("EN", "bogus"), "fil");
});

const area = locationFromNames("Cabanatuan", "Sumacab Este");
const listing = {
  name: "Study space",
  city: "Cabanatuan",
  barangay: "Sumacab Este",
  location: area,
  landmark: "Near demo library",
  school: "NEUST",
  beds: 2,
  rents: [2800, 3000],
  gender: "Women only",
  amenities: ["Wi-Fi"],
  description: "Quiet room",
};

test("PSGC hierarchy maps legacy locations and filters alongside keyword, price and vacancy", () => {
  assert.equal(areaOptions("region", area).length, 18);
  assert.equal(validLocation(area), true);
  assert.equal(
    listingLocation({ city: "Cabanatuan", barangay: "Sumacab Este" }).city,
    "0304903000",
  );
  assert.equal(validLocation({ ...area, province: "0102800000" }), false);
  const listings = [
    listing,
    { ...listing, name: "Full", beds: 0 },
    {
      ...listing,
      name: "Other city",
      location: locationFromNames("Baguio", ""),
    },
  ];
  assert.deepEqual(
    filterListings(listings, {
      ...emptyFilters,
      location: area,
      keyword: "study",
      nearby: "library",
      vacancy: "open",
      min: "2800",
      max: "2850",
      amenities: ["wi-fi"],
      gender: "Women only",
    }),
    [listing],
  );
  assert.deepEqual(
    filterListings(listings, {
      ...emptyFilters,
      location: area,
      vacancy: "full",
    }),
    [listings[1]],
  );
});

test("Taglish paste extracts useful fields and keeps contact hints outside public copy", () => {
  const post = parsePost(`Female bedspace only
📍 Sumacab Este, Cabanatuan City
₱2,800/month
Near NEUST
Inclusions: tubig, Wi-Fi
May sariling CR at aircon
PM lang po — 0912 345 6789`);
  assert.equal(post.title, "");
  assert.equal(post.price, 2800);
  assert.deepEqual(post.location, area);
  assert.equal(post.gender, "women_only");
  assert.deepEqual(post.amenities, ["Wi-Fi", "Aircon", "Private CR"]);
  assert.deepEqual(post.inclusions, ["Tubig", "Wi-Fi"]);
  assert.equal(post.contacts.length, 1);
  assert.equal(post.nearby, "NEUST");
  assert.equal(
    parsePost(
      "Room for rent\nDeposit: 4000\nUpa: 2.5k\nLalaki lang\nWalang parking",
    ).price,
    2500,
  );
  assert.equal(
    parsePost(
      "Room for rent\nDeposit: 4000\nUpa: 2.5k\nLalaki lang\nWalang parking",
    ).gender,
    "men_only",
  );
  assert.equal(parsePost("PM lang po\n0912 345 6789").price, undefined);
  assert.equal(parsePost("Walang parking").amenities.length, 0);
});

test("duplicates use the owner's title and price or an exact photo hash", () => {
  const sample = {
    name: "Quiet Study Bedspace",
    city: "Cabanatuan",
    price: 3000,
    hashes: ["abcdef"],
  };
  assert.equal(
    findDuplicate([sample], {
      ...sample,
      name: "Study Bedspace Quiet",
      price: 3200,
      hashes: [],
    }),
    sample,
  );
  assert.equal(
    findDuplicate([sample], {
      ...sample,
      name: "Different house",
      price: 5000,
    }),
    sample,
  );
  assert.equal(
    findDuplicate([sample], {
      ...sample,
      name: "Different house",
      price: 5000,
      hashes: ["different"],
    }),
    undefined,
  );
});

test("price hint uses only comparable city listings and reports a sample count", () => {
  const sample = {
    name: "Sample",
    city: "Cabanatuan",
    cityCode: area.city,
    price: 3000,
  };
  assert.deepEqual(
    priceHint(
      [
        sample,
        { ...sample, price: 2500 },
        { ...sample, cityCode: "other" },
        { ...sample, price: null },
      ],
      "Cabanatuan City",
      area.city,
    ),
    { min: 2500, max: 3000, count: 2 },
  );
  assert.equal(priceHint([sample], "Baguio", "other"), null);
});

test("favorites round-trip through storage, toggle, and retain stable recent order", () => {
  assert.deepEqual(readSlugs('["listing-a","listing-a",null,"not a slug"]'), [
    "listing-a",
  ]);
  assert.deepEqual(readSlugs("{oops"), []);
  const saved = toggleFavorite(["listing-a"], "listing-b");
  assert.deepEqual(readSlugs(JSON.stringify(saved)), [
    "listing-b",
    "listing-a",
  ]);
  assert.deepEqual(toggleFavorite(saved, "listing-a"), ["listing-b"]);
  assert.deepEqual(addRecent(["listing-a", "listing-b"], "listing-b"), [
    "listing-b",
    "listing-a",
  ]);
});

test("booking dates use inclusive start and exclusive end, and require every occupant's bed", () => {
  assert.equal(addMonths("2027-01-31", 1), "2027-02-28");
  assert.equal(
    staysOverlap("2027-01-31", "2027-02-28", "2027-02-28", "2027-03-01"),
    false,
  );
  const row = {
    room_id: "r",
    bed_id: "a",
    bed_open: true,
    stay_start: "2027-01-01",
    stay_end: "2027-02-01",
  };
  assert.deepEqual(
    bookableBeds(
      [row, { ...row, bed_id: "b", stay_start: null }],
      "2027-01-05",
      "2027-02-05",
    ),
    ["b"],
  );
  assert.equal(bookingPhone("0912 345 6789"), "+639123456789");
});

test("public pins are snapped to the coarse grid and distance increases with separation", () => {
  assert.deepEqual(approximatePoint(15.481, 120.967), {
    lat: 15.48,
    lng: 120.96,
  });
  assert.equal(approximatePoint(0, 0), null);
  assert.equal(distanceKm({ lat: 10, lng: 120 }, { lat: 10, lng: 120 }), 0);
  assert.ok(distanceKm({ lat: 10, lng: 120 }, { lat: 11, lng: 120 }) > 100);
});

test("waitlist toggle adds and removes a full listing", () => {
  assert.deepEqual(toggleWaitlist([], "villa-estrella"), ["villa-estrella"]);
  assert.deepEqual(toggleWaitlist(["villa-estrella"], "villa-estrella"), []);
});
