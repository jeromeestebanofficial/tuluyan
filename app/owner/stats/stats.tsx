import { activeTenant, formatCentavos, rentSummary } from "../../../lib/rent";
import type { RentalData } from "../../../src/lib/rent-owner";

export function Stats({
  data,
  today,
  views,
  contacts,
  demo = false,
}: {
  data: RentalData;
  today: string;
  views: number;
  contacts: number;
  demo?: boolean;
}) {
  const beds = data.houses.flatMap((house) =>
    house.rooms.flatMap((room) => room.beds),
  );
  const occupied = new Set(
    data.tenants
      .filter((tenant) => activeTenant(tenant, today))
      .map((tenant) => tenant.bed_id),
  );
  const count = beds.filter((bed) => occupied.has(bed.id)).length;
  const { collected, month } = rentSummary(data.tenants, data.payments, today);
  const metrics = [
    {
      label: "Listing views",
      value: views,
      detail: demo ? "Demo views in this browser" : "Lahat ng na-record na views",
    },
    {
      label: "Contact taps",
      value: contacts,
      detail: demo ? "Demo taps in this browser" : "Messenger, call at SMS",
    },
    {
      label: "Occupancy rate",
      value: beds.length ? `${Math.round((count / beds.length) * 100)}%` : "—",
      detail: `${count} occupied / ${beds.length} total beds`,
    },
    {
      label: "Collected this month",
      value: formatCentavos(collected),
      detail: month.slice(0, 7),
    },
  ];
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {metrics.map(({ label, value, detail }) => (
        <div className="panel section-panel" key={label}>
          <dt>{label}</dt>
          <dd className="price mt-2">{value}</dd>
          <dd className="muted mt-2 text-sm">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
