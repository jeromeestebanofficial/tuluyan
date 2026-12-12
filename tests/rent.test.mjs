import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activeTenant,
  dueDate,
  manilaDate,
  rentSummary,
  validDate,
} from "../lib/rent.ts";

const tenant = {
  id: "demo-tenant",
  bed_id: "demo-bed",
  display_name: "Demo tenant",
  monthly_rent_centavos: 250099,
  due_day: 5,
  move_in_on: "2026-01-01",
  move_out_on: null,
  deposit_advance_notes: "",
  phone: null,
  messenger_handle: null,
};

const receipt = {
  tenant_id: tenant.id,
  rent_month: "2026-02-01",
  amount_centavos: 250099,
  received_on: "2026-02-07",
  method: "cash",
  reference_note: "",
};

test("rent becomes overdue the day after the due date in Manila", () => {
  const status = (date) => rentSummary([tenant], [], date).dues[0].status;
  assert.equal(status("2026-02-04"), "Upcoming");
  assert.equal(status("2026-02-05"), "Due today");
  assert.equal(status("2026-02-06"), "Overdue");
  assert.equal(manilaDate(new Date("2026-02-05T16:00:00Z")), "2026-02-06");
});

test("due days are clamped to month end and never precede move-in", () => {
  assert.equal(dueDate({ ...tenant, due_day: 31 }, "2026-02-01"), "2026-02-28");
  assert.equal(dueDate({ ...tenant, due_day: 31 }, "2028-02-01"), "2028-02-29");
  assert.equal(
    dueDate({ ...tenant, move_in_on: "2026-02-09" }, "2026-02-01"),
    "2026-02-09",
  );
  assert.equal(validDate("2026-02-29"), false);
  assert.equal(validDate("2028-02-29"), true);
});

test("expected uses overlapping tenancies while collected uses receipt dates", () => {
  const ended = {
    ...tenant,
    id: "demo-ended",
    move_out_on: "2026-02-03",
    monthly_rent_centavos: 90000,
  };
  const previous = {
    ...tenant,
    id: "demo-previous",
    move_out_on: "2026-01-31",
  };
  const future = { ...tenant, id: "demo-future", move_in_on: "2026-03-01" };
  const payments = [
    receipt,
    {
      ...receipt,
      tenant_id: previous.id,
      rent_month: "2026-01-01",
      amount_centavos: 70000,
    },
    {
      ...receipt,
      tenant_id: ended.id,
      amount_centavos: 90000,
      received_on: null,
    },
    {
      ...receipt,
      tenant_id: future.id,
      rent_month: "2026-03-01",
      received_on: "2026-01-31",
    },
    { ...receipt, tenant_id: future.id, received_on: "2026-02-28" },
  ];
  const summary = rentSummary(
    [tenant, ended, previous, future],
    payments,
    "2026-02-10",
  );
  assert.equal(summary.expected, 340099);
  assert.equal(summary.collected, 320099);
  assert.deepEqual(
    summary.dues.map(({ status }) => status),
    ["Paid", "Overdue"],
  );
  assert.equal(activeTenant(ended, "2026-02-02"), true);
  assert.equal(activeTenant(ended, "2026-02-03"), false);
});

test("partial receipts reduce the balance and add up for the rent month", () => {
  const partial = {
    ...receipt,
    amount_centavos: 200000,
    received_on: "2026-01-28",
  };
  const remainder = { ...receipt, amount_centavos: 50099 };
  const before = rentSummary([tenant], [partial], "2026-02-07");
  assert.equal(before.dues[0].balance, 50099);
  assert.equal(before.dues[0].status, "Overdue");
  assert.equal(before.collected, 0);
  const after = rentSummary([tenant], [partial, remainder], "2026-02-07");
  assert.equal(after.dues[0].status, "Paid");
  assert.equal(after.collected, 50099);
});
