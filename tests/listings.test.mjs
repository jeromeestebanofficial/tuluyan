import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyFilters, filterListings } from "../lib/listings.ts";

const listings = [
  {
    school: "Demo School",
    barangay: "Sample East",
    city: "Sample City",
    rents: [1800, 3000],
    gender: "Women only",
    amenities: ["Wi-Fi", "Kitchen"],
  },
  {
    school: "Sample School",
    barangay: "Sample West",
    city: "Sample City",
    rents: [2400.5],
    gender: "Any gender",
    amenities: ["Wi-Fi"],
  },
  {
    school: "Demo School",
    barangay: "Sample North",
    city: "Sample City",
    rents: [],
    gender: "Men only",
    amenities: [],
  },
];

function search(filters) {
  return filterListings(listings, { ...emptyFilters, ...filters });
}

test("search matches school, barangay, or city", () => {
  assert.deepEqual(search({ schoolArea: "Demo School" }), [
    listings[0],
    listings[2],
  ]);
  assert.deepEqual(search({ schoolArea: "Sample West" }), [listings[1]]);
  assert.deepEqual(search({ schoolArea: "Sample City" }), listings);
});

test("price bounds are inclusive and must apply to the same bed", () => {
  assert.deepEqual(search({ min: "1800", max: "1800" }), [listings[0]]);
  assert.deepEqual(search({ min: "2000", max: "2500" }), [listings[1]]);
  assert.deepEqual(search({ min: "3000" }), [listings[0]]);
  assert.deepEqual(search({ max: "2400.50" }), [listings[0], listings[1]]);
  assert.deepEqual(search({ min: "4000", max: "3000" }), []);
  assert.deepEqual(search({}), listings);
});

test("all selected amenities and the gender filter must match", () => {
  assert.deepEqual(
    search({ amenities: ["Wi-Fi", "Kitchen"], gender: "Women only" }),
    [listings[0]],
  );
  assert.deepEqual(
    search({ amenities: ["Wi-Fi", "Kitchen"], gender: "Any gender" }),
    [],
  );
  assert.deepEqual(search({ amenities: ["Wi-Fi"], gender: "Any gender" }), [
    listings[1],
  ]);
});
