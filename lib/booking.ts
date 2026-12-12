export type BookingStatus =
  "pending" | "approved" | "declined" | "cancelled" | "completed";
export type BookingEvent = "requested" | BookingStatus | "expired" | "message";
export type CalendarRow = {
  room_id: string;
  room_name: string;
  bed_id: string;
  bed_name: string;
  bed_open: boolean;
  stay_start: string | null;
  stay_end: string | null;
  state: "occupied" | "reserved" | null;
};

export const bookingStatus = {
  pending: ["Pending", "Pending"],
  approved: ["Aprubado", "Approved"],
  declined: ["Tinanggihan", "Declined"],
  cancelled: ["Kinansela", "Cancelled"],
  completed: ["Tapos na", "Completed"],
} satisfies Record<BookingStatus, [string, string]>;

export function addMonths(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number);
  const end = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
  ).getUTCDate();
  end.setUTCDate(Math.min(day, lastDay));
  return end.toISOString().slice(0, 10);
}

export function addDays(date: string, days: number) {
  const end = new Date(`${date}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + days);
  return end.toISOString().slice(0, 10);
}

export function staysOverlap(
  start: string,
  end: string,
  otherStart: string,
  otherEnd: string | null,
) {
  return (!otherEnd || start < otherEnd) && otherStart < end;
}

export function bookingPhone(raw: string) {
  const phone = raw
    .trim()
    .replace(/[\s()-]/g, "")
    .replace(/^09(\d{9})$/, "+639$1");
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

export function isBookingDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

export function bookingFields(form: FormData) {
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const start = field("start_on");
  const months = Number(field("months"));
  const people = Number(field("people"));
  const applicant = field("applicant");
  const phone = bookingPhone(field("phone"));
  const note = field("note");
  if (
    !isBookingDate(start) ||
    !Number.isInteger(months) ||
    months < 1 ||
    months > 12 ||
    !Number.isInteger(people) ||
    people < 1 ||
    people > 50 ||
    !applicant ||
    applicant.length > 100 ||
    !phone ||
    note.length > 1000
  )
    return null;
  return {
    start_on: start,
    months,
    people,
    applicant,
    contact_phone: phone,
    note,
  };
}

export function bookableBeds(rows: CalendarRow[], from: string, until: string) {
  const available = new Map<string, boolean>();
  for (const row of rows) {
    const open =
      row.bed_open &&
      !(
        row.stay_start &&
        staysOverlap(from, until, row.stay_start, row.stay_end)
      );
    available.set(row.bed_id, (available.get(row.bed_id) ?? true) && open);
  }
  return [...available].filter(([, open]) => open).map(([bed]) => bed);
}

export const notificationTitles: Record<BookingEvent, string> = {
  pending: "Pending na booking",
  requested: "May bagong booking request",
  approved: "Aprubado ang booking",
  declined: "Tinanggihan ang booking",
  cancelled: "Kinansela ang booking",
  completed: "Tapos na ang booking",
  expired: "Nag-expire ang booking request",
  message: "May bagong mensahe sa booking",
};

export function bookingReturnPath(
  slug: unknown,
  room?: unknown,
  bed?: unknown,
  date?: unknown,
) {
  if (
    typeof slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 100
  )
    return "/bookings/";
  const query = new URLSearchParams();
  if (typeof room === "string" && /^[a-z0-9-]{1,60}$/i.test(room))
    query.set("room", room);
  if (typeof bed === "string" && /^[a-z0-9-]{1,60}$/i.test(bed))
    query.set("bed", bed);
  if (isBookingDate(date)) query.set("date", date);
  return `/listings/${slug}/reserve/${query.size ? `?${query}` : ""}`;
}
