import { validDate } from "./rent";
import { value } from "./house-input";
import type { Database } from "../src/lib/database.types";

export type Plan = Database["public"]["Tables"]["owner_plans"]["Row"];

export function planInput(ownerId: string, form: FormData): Plan | null {
  const plan = value(form, "plan");
  const paidUntil = value(form, "paid_until");
  const receivedOn = value(form, "received_on");
  const receivedVia = value(form, "received_via");
  if (
    (plan !== "free" && plan !== "monthly") ||
    (paidUntil && (plan === "free" || !validDate(paidUntil))) ||
    (receivedOn && !validDate(receivedOn)) ||
    (receivedVia && receivedVia !== "gcash" && receivedVia !== "cash") ||
    Boolean(receivedOn) !== Boolean(receivedVia)
  )
    return null;
  return {
    owner_id: ownerId,
    plan,
    paid_until: paidUntil || null,
    received_on: receivedOn || null,
    received_via:
      receivedVia === "gcash" || receivedVia === "cash" ? receivedVia : null,
  };
}
