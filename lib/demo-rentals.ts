import { listings } from "./mock-data";
import { monthStart } from "./rent";
import type { RentalData } from "../src/lib/rent-owner";
import type { Database } from "../src/lib/database.types";
import { genderLabels } from "./listings";

type Tables = Database["public"]["Tables"];
export type DemoRoom = Tables["rooms"]["Row"] & {
  beds: Tables["beds"]["Row"][];
};
export type DemoHouse = Tables["houses"]["Row"] & {
  rooms: DemoRoom[];
  photos: Tables["photos"]["Row"][];
};
export type DemoData = Omit<RentalData, "houses"> & {
  houses: DemoHouse[];
  plans: Tables["owner_plans"]["Row"][];
};

export const demoOwner = { id: "demo-owner", display_name: "Demo owner" };
const demoBarangays: Record<string, string> = {
  Bitas: "0304903016",
  "Mabini Extension": "0304903046",
  "Sumacab Este": "0304903094",
};
const created = "2026-01-01T00:00:00.000Z";

export function demoRentals(today: string): DemoData {
  const houses: DemoHouse[] = listings.map((listing, index) => ({
    id: listing.slug,
    slug: listing.slug,
    name: listing.name,
    is_published: true,
    owner_id: demoOwner.id,
    created_at: created,
    region_code: "0300000000",
    province_code: "0304900000",
    city_code: "0304903000",
    barangay_code: demoBarangays[listing.barangay] ?? null,
    area_lat: 15.48,
    area_lng: 120.96,
    inclusions: [],
    city: listing.city,
    barangay: listing.barangay,
    landmark: listing.landmark,
    school: listing.school,
    gender_policy:
      listing.gender === genderLabels.women_only
        ? "women_only"
        : listing.gender === genderLabels.men_only
          ? "men_only"
          : "any_gender",
    description: listing.description,
    amenities: listing.amenities,
    house_rules: listing.rules,
    photos: [],
    vacancy_confirmed_on: null,
    admin_visited_at: null,
    admin_hidden: false,
    public_phone: null,
    messenger_handle: null,
    rooms: [
      {
        id: `demo-room-${index}`,
        label: "Room A",
        house_id: listing.slug,
        owner_id: demoOwner.id,
        created_at: created,
        is_open: true,
        is_published: true,
        vacancy_confirmed_at: listing.confirmed,
        beds: Array.from({ length: listing.beds + 2 }, (_, bed) => ({
          id: `demo-bed-${index}-${bed}`,
          label: `Bed ${bed + 1}`,
          room_id: `demo-room-${index}`,
          owner_id: demoOwner.id,
          created_at: created,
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
    plans: [],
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
