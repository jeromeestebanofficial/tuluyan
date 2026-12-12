import { redirect } from "next/navigation";
import { BookingWorkspace } from "../../components/booking-workspace";
import { DemoBookings } from "../../components/demo-bookings";
import { manilaDate } from "../../lib/rent";
import { loadBookingWorkspace } from "../../src/lib/bookings";
import { ownerClient } from "../../src/lib/supabase-server";

export default async function BookingsPage() {
  const client = await ownerClient();
  if (!client)
    return (
      <div className="shell inner-page">
        <DemoBookings mode="tenant" today={manilaDate()} />
      </div>
    );
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/owner/login/?next=bookings");
  const workspace = await loadBookingWorkspace(client, { requester: user.id });
  return (
    <div className="shell inner-page">
      <BookingWorkspace mode="tenant" {...workspace} />
    </div>
  );
}
