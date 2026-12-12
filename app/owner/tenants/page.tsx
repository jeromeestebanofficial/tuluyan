import type { Metadata } from "next";
import { listingTimestamp } from "../../../src/lib/public-listings";
import { manilaDate } from "../../../lib/rent";
import { loadRentals, requireRentalOwner } from "../../../src/lib/rent-owner";
import { DemoOwner } from "../demo-owner";
import { OwnerHeader, OwnerNav } from "../owner-parts";
import { Tracker } from "./tracker";

export const metadata: Metadata = {
  title: "Tenants at rent",
  robots: { index: false },
};
export const dynamic = "force-dynamic";

export default async function TenantsPage() {
  const session = await requireRentalOwner();
  const today = manilaDate();
  if (!session)
    return <DemoOwner page="tenants" today={today} now={listingTimestamp()} />;
  const data = await loadRentals(session);
  return (
    <div className="shell inner-page owner-page">
      <OwnerHeader title="Tenants at rent" />
      <OwnerNav />
      <Tracker data={data} today={today} />
    </div>
  );
}
