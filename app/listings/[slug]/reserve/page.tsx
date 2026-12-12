import Link from "next/link";
import { notFound } from "next/navigation";
import { Copy } from "../../../../components/language";
import { DemoReservation } from "../../../../components/demo-bookings";
import { ReservationForm } from "../../../../components/reservation-form";
import { manilaDate } from "../../../../lib/rent";
import { getBookingCalendar } from "../../../../src/lib/bookings";
import { getPublicListing } from "../../../../src/lib/public-listings";
import { ownerClient } from "../../../../src/lib/supabase-server";

export default async function ReservePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ room?: string; bed?: string; date?: string }>;
}) {
  const { slug } = await params;
  const { room, bed, date } = await searchParams;
  const today = manilaDate();
  const client = await ownerClient();
  const title = (
    <Link className="back-link" href={`/listings/${slug}/`}>
      <Copy text="Balik sa listing" />
    </Link>
  );
  if (!client)
    return (
      <div className="shell inner-page">
        {title}
        <DemoReservation
          slug={slug}
          today={today}
          room={room}
          bed={bed}
          date={date}
        />
      </div>
    );
  const [listing, session] = await Promise.all([
    getPublicListing(slug),
    client.auth.getUser(),
  ]);
  if (!listing?.id) notFound();
  const calendar = await getBookingCalendar(client, listing.id, today);
  return (
    <div className="shell inner-page">
      {title}
      <h1 className="mb-3">{listing.name}</h1>
      <ReservationForm
        slug={slug}
        rows={calendar}
        today={today}
        initialRoom={room}
        initialBed={bed}
        initialDate={date}
        signedIn={Boolean(session.data.user)}
      />
    </div>
  );
}
