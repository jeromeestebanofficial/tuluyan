import type { Metadata } from "next";
import { listingTimestamp } from "../../../src/lib/public-listings";
import { manilaDate } from "../../../lib/rent";
import { loadRentals, requireRentalOwner } from "../../../src/lib/rent-owner";
import { DemoOwner } from "../demo-owner";
import { OwnerHeader, OwnerNav } from "../owner-parts";
import { Stats } from "./stats";

export const metadata: Metadata = {
  title: "Owner stats",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function StatsPage() {
  const session = await requireRentalOwner();
  const today = manilaDate();
  if (!session)
    return <DemoOwner page="stats" today={today} now={listingTimestamp()} />;
  const { client, ownerId } = session;
  const events = () =>
    client
      .from("inquiry_events")
      .select("id", { count: "exact", head: true })
      .eq("owner_id", ownerId);
  const [data, views, contacts] = await Promise.all([
    loadRentals(session),
    events().eq("event_type", "listing_view"),
    events().in("event_type", [
      "contact_messenger",
      "contact_call",
      "contact_sms",
    ]),
  ]);
  if (views.error || contacts.error)
    throw new Error("Could not load listing stats");

  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader title="Owner stats" />
      <OwnerNav />
      <Stats
        data={data}
        today={today}
        views={views.count ?? 0}
        contacts={contacts.count ?? 0}
      />
    </div>
  );
}
