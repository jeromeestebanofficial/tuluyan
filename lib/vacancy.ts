type PublishedBed = { is_available: boolean; monthly_rent_centavos: number };
type PublishedRoom = {
  label: string;
  is_open: boolean;
  vacancy_confirmed_at: string | null;
  beds: PublishedBed[];
};

export function summarizeVacancy(rooms: PublishedRoom[]) {
  const visibleRooms = rooms.filter((room) => room.beds.length > 0);
  const available = visibleRooms.flatMap((room) =>
    room.is_open ? room.beds.filter((bed) => bed.is_available) : [],
  );
  const pricedBeds = available.length
    ? available
    : visibleRooms.flatMap((room) => room.beds);
  const rents = pricedBeds.map((bed) => bed.monthly_rent_centavos / 100);
  const details = visibleRooms.map((room) => ({
    label: room.label,
    beds: countAvailable(room.beds, room.is_open),
    confirmed: room.vacancy_confirmed_at,
  }));
  // Use the oldest room confirmation so a newly updated room can't hide stale vacancy.
  const dates = details.flatMap((room) => room.confirmed ?? []);
  const confirmed =
    dates.length && dates.length === details.length
      ? dates.reduce((oldest, value) =>
          Date.parse(value) < Date.parse(oldest) ? value : oldest,
        )
      : null;

  return {
    beds: available.length,
    rents,
    price: rents.length
      ? rents.reduce((lowest, rent) => Math.min(lowest, rent))
      : null,
    confirmed,
    rooms: details,
  };
}

const day = 24 * 60 * 60 * 1000;

export function isStale(confirmed: string | null, now = Date.now()) {
  return confirmed !== null && now - Date.parse(confirmed) > 45 * day;
}

export function countAvailable(beds: { is_available: boolean }[], open = true) {
  return open ? beds.filter((bed) => bed.is_available).length : 0;
}

export function vacancyLabel(count: number) {
  return count === 0
    ? "Full · Walang bakanteng bed"
    : `${count} ${count === 1 ? "bed" : "beds"} available`;
}

export function vacancyCandidate<
  T extends {
    id: string;
    label: string;
    is_available: boolean;
    is_published: boolean;
  },
>(beds: T[], occupied: ReadonlySet<string>, available: boolean) {
  return beds
    .filter((bed) => bed.is_available !== available && !occupied.has(bed.id))
    .sort(
      (a, b) =>
        Number(b.is_published) - Number(a.is_published) ||
        a.label.localeCompare(b.label),
    )[0];
}
