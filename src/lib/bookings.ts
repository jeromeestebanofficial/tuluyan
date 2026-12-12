import { addDays } from "../../lib/booking";
import { manilaDate } from "../../lib/rent";
import { ownerClient } from "./supabase-server";
import { readPages } from "./rent-owner";

type Client = NonNullable<Awaited<ReturnType<typeof ownerClient>>>;

export async function getBookingCalendar(
  client: Client,
  listingId: string,
  now: string,
) {
  return readPages((from, to) =>
    client
      .rpc("listing_booking_calendar", {
        listing_id: listingId,
        calendar_start: now,
        calendar_end: addDays(now, 740),
      })
      .order("room_id")
      .order("bed_id")
      .order("stay_start")
      .order("state")
      .range(from, to),
  );
}

export async function loadBookingWorkspace(
  client: Client,
  scope: { requester: string } | { owner: string } | "admin",
) {
  const expired = await client.rpc("expire_my_bookings");
  if (expired.error) throw new Error("Could not expire reservations");
  const bookings = await readPages((from, to) => {
    let query = client.from("bookings").select("*");
    if (scope !== "admin")
      query =
        "owner" in scope
          ? query.eq("owner_id", scope.owner)
          : query.eq("requester_id", scope.requester);
    return query
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to);
  });
  const ids = bookings.map(({ id }) => id);
  const messages = [];
  for (let offset = 0; offset < ids.length; offset += 100) {
    messages.push(
      ...(await readPages((from, to) =>
        client
          .from("booking_messages")
          .select("*")
          .in("booking_id", ids.slice(offset, offset + 100))
          .order("created_at")
          .order("id")
          .range(from, to),
      )),
    );
  }

  const bookingHouses = [
    ...new Set(
      bookings.flatMap(({ house_id, status }) =>
        house_id && status === "approved" ? [house_id] : [],
      ),
    ),
  ];
  const areas = [];
  const contacts = [];
  for (let offset = 0; offset < bookingHouses.length; offset += 100) {
    const ids = bookingHouses.slice(offset, offset + 100);
    const currentAreas = await client
      .from("houses")
      .select("id, city, barangay, area_lat, area_lng")
      .in("id", ids);
    if (currentAreas.error) throw new Error("Could not load areas");
    areas.push(...currentAreas.data);
    if (scope !== "admin") {
      const response = await client
        .from("booking_house_contacts")
        .select("*")
        .in("house_id", ids);
      if (response.error) throw new Error("Could not load contacts");
      contacts.push(...response.data);
    }
  }

  const allocations = [];
  if (scope !== "admin" && "owner" in scope) {
    const approved = bookings
      .filter(({ status }) => status === "approved")
      .map(({ id }) => id);
    for (let offset = 0; offset < approved.length; offset += 100) {
      allocations.push(
        ...(await readPages((from, to) =>
          client
            .from("booking_beds")
            .select("*")
            .in("booking_id", approved.slice(offset, offset + 100))
            .order("booking_id")
            .order("bed_id")
            .range(from, to),
        )),
      );
    }
  }

  return {
    bookings,
    messages,
    contacts,
    areas,
    allocations,
    today: manilaDate(),
  };
}
