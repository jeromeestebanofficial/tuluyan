import { listings } from "./mock-data";
import { monthStart } from "./rent";
import type { RentalData } from "../src/lib/rent-owner";

export const demoVacancyCookie = "tuluyan_demo_vacancy";

export function demoRentals(today: string): RentalData {
  const houses = listings.map((listing, index) => ({
    id: listing.slug,
    slug: listing.slug,
    name: listing.name,
    is_published: true,
    rooms: [
      {
        id: `demo-room-${index}`,
        label: "Room A",
        is_open: true,
        is_published: true,
        vacancy_confirmed_at: listing.confirmed,
        beds: Array.from({ length: listing.beds + 2 }, (_, bed) => ({
          id: `demo-bed-${index}-${bed}`,
          label: `Bed ${bed + 1}`,
          monthly_rent_centavos: (listing.price ?? 0) * 100,
          is_available: bed >= 2,
          is_published: true,
        })),
      },
    ],
  }));
  const tenants = houses.flatMap((house, index) =>
    house.rooms[0].beds.slice(0, 2).map((bed, number) => ({
      id: `demo-tenant-${index}-${number}`,
      bed_id: bed.id,
      display_name: `Demo tenant ${index * 2 + number + 1}`,
      monthly_rent_centavos: bed.monthly_rent_centavos,
      due_day: number ? 25 : 5,
      move_in_on: "2026-01-01",
      move_out_on: null,
      deposit_advance_notes: "Sample deposit and advance notes",
      phone: null,
      messenger_handle: null,
    })),
  );
  return {
    houses,
    tenants,
    payments: [
      {
        tenant_id: tenants[0].id,
        rent_month: monthStart(today),
        amount_centavos: tenants[0].monthly_rent_centavos,
        received_on: today,
        method: "cash",
        reference_note: "Demo receipt",
      },
    ],
  };
}
