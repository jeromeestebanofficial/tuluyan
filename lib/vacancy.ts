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
    beds: room.is_open ? room.beds.filter((bed) => bed.is_available).length : 0,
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
