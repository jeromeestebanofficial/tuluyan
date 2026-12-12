import { bookingReturnPath } from "./booking.ts";

export type AccountRole = "student" | "owner" | "admin";

export function signupRole(value: unknown) {
  return value === "owner" ? "owner" : "student";
}

export type AccountQuery = {
  next?: string;
  listing?: string;
  room?: string;
  bed?: string;
  date?: string;
};

export function accountQuery(values: {
  get(key: string): unknown;
}): AccountQuery {
  const next = values.get("next");
  if (next === "notifications" || next === "owner" || next === "admin")
    return { next };
  if (next !== "bookings") return {};
  const query: AccountQuery = { next };
  for (const key of ["listing", "room", "bed", "date"] as const) {
    const value = values.get(key);
    if (typeof value === "string" && /^[a-z0-9-]{1,100}$/i.test(value))
      query[key] = value;
  }
  return query;
}

export function accountHref(path: string, query: AccountQuery) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query))
    if (value) params.set(key, value);
  return path + (params.size ? `?${params}` : "");
}

export function accountDestination(
  role: AccountRole,
  query: AccountQuery = {},
) {
  if (role === "admin") return "/admin/";
  if (query.next === "bookings")
    return bookingReturnPath(query.listing, query.room, query.bed, query.date);
  if (query.next === "notifications") return "/notifications/";
  if (role === "owner") return "/owner/";
  return "/bookings/";
}
