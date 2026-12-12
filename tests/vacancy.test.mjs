import assert from "node:assert/strict";
import { test } from "node:test";
import {
  countAvailable,
  isStale,
  summarizeVacancy,
  vacancyCandidate,
  vacancyLabel,
} from "../lib/vacancy.ts";

const older = "2026-09-01T09:00:00Z";
const newer = "2026-10-01T09:00:00Z";
const rooms = [
  {
    label: "Demo A",
    is_open: true,
    vacancy_confirmed_at: newer,
    beds: [
      { is_available: false, monthly_rent_centavos: 150000 },
      { is_available: true, monthly_rent_centavos: 210099 },
    ],
  },
  {
    label: "Demo B",
    is_open: false,
    vacancy_confirmed_at: older,
    beds: [{ is_available: true, monthly_rent_centavos: 200000 }],
  },
  { label: "Demo C", is_open: true, vacancy_confirmed_at: null, beds: [] },
];

test("a closed room hides its vacancies without changing the bed flags", () => {
  const vacancy = summarizeVacancy(rooms);
  assert.equal(vacancy.beds, 1);
  assert.equal(vacancy.price, 2100.99);
  assert.deepEqual(vacancy.rents, [2100.99]);
  assert.equal(vacancy.confirmed, older);
  assert.deepEqual(
    vacancy.rooms.map(({ beds }) => beds),
    [1, 0],
  );
  assert.equal(
    summarizeVacancy([rooms[0], { ...rooms[1], is_open: true }]).beds,
    2,
  );
});

test("vacancy handles full, empty, and unconfirmed listings", () => {
  assert.equal(summarizeVacancy([rooms[1]]).beds, 0);
  assert.equal(summarizeVacancy([rooms[1]]).price, 2000);
  assert.equal(summarizeVacancy([]).price, null);
  assert.equal(summarizeVacancy([]).confirmed, null);
  assert.equal(
    summarizeVacancy([{ ...rooms[0], vacancy_confirmed_at: null }, rooms[1]])
      .confirmed,
    null,
  );
});

test("the stale badge starts strictly after 45 days", () => {
  const threshold = Date.parse(older) + 45 * 86400000;
  assert.equal(isStale(older, threshold - 1), false);
  assert.equal(isStale(older, threshold), false);
  assert.equal(isStale(older, threshold + 1), true);
  assert.equal(isStale(null, threshold + 1), false);
});

test("room adjustments count a single bed and skip beds assigned to tenants", () => {
  const beds = [
    { id: "occupied", label: "A", is_available: false, is_published: true },
    { id: "draft", label: "B", is_available: false, is_published: false },
    { id: "public", label: "C", is_available: false, is_published: true },
  ];
  const occupied = new Set(["occupied"]);
  const next = vacancyCandidate(beds, occupied, true);
  assert.equal(next.id, "public");
  assert.equal(
    vacancyLabel(countAvailable(beds)),
    "Full · Walang bakanteng bed",
  );
  next.is_available = true;
  assert.equal(countAvailable(beds), 1);
  assert.equal(countAvailable(beds, false), 0);
  assert.equal(vacancyCandidate(beds, occupied, false).id, "public");
  assert.equal(vacancyCandidate([beds[0]], occupied, true), undefined);
});
