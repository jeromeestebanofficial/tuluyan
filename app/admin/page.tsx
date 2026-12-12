import type { Metadata } from "next";
import { manilaDate } from "../../lib/rent";
import { getAdminSession } from "../../src/lib/admin";
import { readPages } from "../../src/lib/rent-owner";
import { AdminDashboard, AdminGate, DemoAdmin } from "./dashboard";

export const metadata: Metadata = {
  title: "Admin dashboard",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (session.status === "demo") return <DemoAdmin today={manilaDate()} />;
  if (session.status !== "admin") return <AdminGate status={session.status} />;
  const { client } = session;
  const [owners, houses, plans, stats] = await Promise.all([
    readPages((from, to) =>
      client
        .from("owners")
        .select("id, display_name")
        .order("id")
        .range(from, to),
    ),
    readPages((from, to) =>
      client.from("houses").select("*").order("id").range(from, to),
    ),
    readPages((from, to) =>
      client.from("owner_plans").select("*").order("owner_id").range(from, to),
    ),
    client.rpc("admin_inquiry_stats"),
  ]);
  if (stats.error) throw new Error("Could not load admin inquiry totals");
  return (
    <AdminDashboard
      houses={houses}
      owners={owners}
      plans={plans}
      counts={Object.fromEntries(
        stats.data.map(({ event_type, total }) => [event_type, Number(total)]),
      )}
    />
  );
}
