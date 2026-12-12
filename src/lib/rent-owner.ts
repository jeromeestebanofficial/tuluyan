import { redirect } from "next/navigation";
import { getOwnerSession } from "./owner";
import type { RentPayment, RentTenant } from "../../lib/rent";

export type RentalBed = {
  id: string;
  label: string;
  monthly_rent_centavos: number;
  is_available: boolean;
  is_published: boolean;
};

export type RentalHouse = {
  id: string;
  slug: string;
  name: string;
  is_published: boolean;
  rooms: {
    id: string;
    label: string;
    is_open: boolean;
    is_published: boolean;
    vacancy_confirmed_at: string | null;
    beds: RentalBed[];
  }[];
};

export type RentalData = {
  houses: RentalHouse[];
  tenants: RentTenant[];
  payments: RentPayment[];
};

export async function requireRentalOwner() {
  const session = await getOwnerSession();
  if (session && !session.owner) redirect("/owner/");
  return session?.owner
    ? { client: session.client, ownerId: session.owner.id }
    : null;
}

export async function loadRentals({
  client,
  ownerId,
}: NonNullable<
  Awaited<ReturnType<typeof requireRentalOwner>>
>): Promise<RentalData> {
  const [houses, tenants, payments] = await Promise.all([
    readPages((from, to) =>
      client
        .from("houses")
        .select(
          "id, slug, name, is_published, rooms(id, label, is_open, is_published, vacancy_confirmed_at, beds(id, label, monthly_rent_centavos, is_available, is_published))",
        )
        .eq("owner_id", ownerId)
        .order("id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client
        .from("tenants")
        .select("*")
        .eq("owner_id", ownerId)
        .order("id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client
        .from("payments")
        .select("*")
        .eq("owner_id", ownerId)
        .order("id")
        .range(from, to),
    ),
  ]);
  return { houses, tenants, payments };
}

export async function readPages<T>(
  query: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: unknown }>,
) {
  const rows: T[] = [];
  const size = 100;
  for (let from = 0; ; from += size) {
    const { data, error } = await query(from, from + size - 1);
    if (error || !data) throw new Error("Could not load records");
    rows.push(...data);
    if (data.length < size) return rows;
  }
}
