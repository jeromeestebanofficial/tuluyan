import Link from "next/link";
import { redirect } from "next/navigation";
import { markNotifications } from "../bookings/actions";
import { BookingButton } from "../../components/booking-workspace";
import { DemoNotifications } from "../../components/demo-bookings";
import { Copy } from "../../components/language";
import { formatDate } from "../../lib/listings";
import { ownerClient } from "../../src/lib/supabase-server";
import { notificationTitles } from "../../lib/booking";

export default async function NotificationsPage() {
  const client = await ownerClient();
  if (!client)
    return (
      <div className="shell inner-page">
        <DemoNotifications />
      </div>
    );
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) redirect("/owner/login/?next=bookings");
  const expired = await client.rpc("expire_my_bookings");
  if (expired.error) throw new Error("Could not expire reservations");
  const { data, error } = await client
    .from("booking_notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(0, 99);
  if (error) throw new Error("Could not load notifications");
  return (
    <div className="shell inner-page grid gap-3">
      <h1>
        <Copy text="Notifications" />
      </h1>
      <div className="flex flex-wrap gap-2">
        <Link className="button button-outline" href="/bookings/">
          <Copy text="Mga booking ko" />
        </Link>
        <Link className="button button-outline" href="/owner/bookings/">
          <Copy text="Mga booking request" />
        </Link>
        {data.some(({ read_at }) => !read_at) && (
          <BookingButton
            action={markNotifications}
            label="Markahang nabasa lahat"
          />
        )}
      </div>
      {data.length === 0 ? (
        <p>
          <Copy text="Wala pang notifications." />
        </p>
      ) : (
        <ul className="grid gap-2">
          {data.map((event) => (
            <li key={event.id} className="panel section-panel">
              <strong>
                <Copy text={notificationTitles[event.kind]} />
              </strong>
              <p className="muted">
                {formatDate(event.created_at)}
                {!event.read_at && (
                  <>
                    {" "}
                    · <Copy text="Bago" />
                  </>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
