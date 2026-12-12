import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookingContactEditor,
  BookingWorkspace,
} from "../../../components/booking-workspace";
import { DemoBookings } from "../../../components/demo-bookings";
import { Copy } from "../../../components/language";
import { manilaDate } from "../../../lib/rent";
import { loadBookingWorkspace } from "../../../src/lib/bookings";
import { getOwnerSession } from "../../../src/lib/owner";
import { readPages } from "../../../src/lib/rent-owner";

export default async function OwnerBookings() {
  const session = await getOwnerSession();
  if (!session)
    return (
      <div className="shell inner-page">
        <DemoBookings mode="owner" today={manilaDate()} />
      </div>
    );
  if (!session.owner) redirect("/owner/");
  const { client, owner } = session;
  const [workspace, houses, contacts, beds] = await Promise.all([
    loadBookingWorkspace(client, { owner: owner.id }),
    readPages((from, to) =>
      client
        .from("houses")
        .select("id, name")
        .eq("owner_id", owner.id)
        .order("id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client
        .from("booking_house_contacts")
        .select("*")
        .eq("owner_id", owner.id)
        .order("house_id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client
        .from("beds")
        .select("id, label")
        .eq("owner_id", owner.id)
        .order("id")
        .range(from, to),
    ),
  ]);
  const labels = new Map(beds.map(({ id, label }) => [id, label]));
  return (
    <div className="shell inner-page grid gap-4">
      <Link className="back-link" href="/owner/">
        <Copy text="Balik sa owner dashboard" />
      </Link>
      <BookingWorkspace
        mode="owner"
        {...workspace}
        allocations={workspace.allocations.map((row) => ({
          ...row,
          label: labels.get(row.bed_id),
        }))}
      />
      <section className="panel section-panel">
        <h2>
          <Copy text="Private booking contacts" />
        </h2>
        <p className="muted">
          <Copy text="Makikita lang ng applicant ang contact at direksyon pagkatapos ma-approve ang booking." />
        </p>
        <div className="grid gap-2 mt-3">
          {houses.map((house) => (
            <BookingContactEditor
              key={house.id}
              houseId={house.id}
              name={house.name}
              contact={contacts.find(
                (contact) => contact.house_id === house.id,
              )}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
