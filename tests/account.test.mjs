import assert from "node:assert/strict";
import test from "node:test";
import {
  accountDestination,
  accountHref,
  accountQuery,
  signupRole,
} from "../lib/account.ts";

test("signup supports Student and Owner and admin access comes from the verified role", () => {
  assert.equal(signupRole("admin"), "student");
  assert.equal(signupRole("owner"), "owner");
  assert.equal(accountDestination("student", { next: "admin" }), "/bookings/");
  assert.equal(accountDestination("owner"), "/owner/");
  assert.equal(accountDestination("admin", { next: "owner" }), "/admin/");
});

test("a reservation survives the account flow with its room, bed and date", () => {
  const query = accountQuery(
    new URLSearchParams({
      next: "bookings",
      listing: "sample-house",
      room: "room-1",
      bed: "bed-1",
      date: "2027-02-28",
    }),
  );
  assert.equal(
    accountHref("/signup/", query),
    "/signup/?next=bookings&listing=sample-house&room=room-1&bed=bed-1&date=2027-02-28",
  );
  assert.equal(
    accountDestination("student", query),
    "/listings/sample-house/reserve/?room=room-1&bed=bed-1&date=2027-02-28",
  );
});

test("invalid booking targets, dates, and external redirects are ignored", () => {
  assert.equal(
    accountDestination("student", {
      next: "bookings",
      listing: "//example.test",
    }),
    "/bookings/",
  );
  assert.equal(
    accountDestination("student", { next: "https://example.test" }),
    "/bookings/",
  );
  assert.equal(
    accountDestination("student", {
      next: "bookings",
      listing: "sample-house",
      date: "2027-02-29",
    }),
    "/listings/sample-house/reserve/",
  );
});
