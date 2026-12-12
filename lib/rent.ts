export type RentTenant = {
  id: string;
  bed_id: string;
  display_name: string;
  move_in_on: string;
  move_out_on: string | null;
  monthly_rent_centavos: number;
  due_day: number;
  deposit_advance_notes: string;
  phone: string | null;
  messenger_handle: string | null;
};

export const paymentMethods = {
  cash: "Cash",
  gcash: "GCash",
  other: "Other",
} as const;

export type RentPayment = {
  tenant_id: string;
  rent_month: string;
  amount_centavos: number;
  received_on: string | null;
  method: keyof typeof paymentMethods | null;
  reference_note: string;
};

export const manilaDate = (now = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Manila" }).format(now);

export function validDate(value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export const monthStart = (date: string) => `${date.slice(0, 7)}-01`;

export function monthEnd(date: string) {
  const [year, month] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
}

export function dueDate(tenant: RentTenant, month: string) {
  const end = monthEnd(month);
  const day = Math.min(tenant.due_day, Number(end.slice(-2)));
  const scheduled = `${month.slice(0, 7)}-${String(day).padStart(2, "0")}`;
  return tenant.move_in_on > scheduled ? tenant.move_in_on : scheduled;
}

export function activeTenant(tenant: RentTenant, today: string) {
  return (
    tenant.move_in_on <= today &&
    (!tenant.move_out_on || tenant.move_out_on > today)
  );
}

export function billable(tenant: RentTenant, month: string) {
  return (
    tenant.move_in_on <= monthEnd(month) &&
    (!tenant.move_out_on || tenant.move_out_on >= month)
  );
}

export function rentSummary(
  tenants: RentTenant[],
  payments: RentPayment[],
  today: string,
) {
  const month = monthStart(today);
  const received = payments.filter(
    (payment) => payment.received_on && payment.received_on <= today,
  );
  const byTenant = new Map<string, number>();
  for (const payment of received) {
    if (payment.rent_month === month) {
      byTenant.set(
        payment.tenant_id,
        (byTenant.get(payment.tenant_id) ?? 0) + payment.amount_centavos,
      );
    }
  }
  const dues = tenants
    .filter((tenant) => billable(tenant, month))
    .map((tenant) => {
      const due = dueDate(tenant, month);
      const balance = Math.max(
        0,
        tenant.monthly_rent_centavos - (byTenant.get(tenant.id) ?? 0),
      );
      const status = !balance
        ? "Paid"
        : due < today
          ? "Overdue"
          : due === today
            ? "Due today"
            : "Upcoming";
      return { tenant, due, balance, status };
    })
    .sort(
      (a, b) =>
        a.due.localeCompare(b.due) ||
        a.tenant.display_name.localeCompare(b.tenant.display_name),
    );

  return {
    month,
    dues,
    expected: dues.reduce(
      (sum, { tenant }) => sum + tenant.monthly_rent_centavos,
      0,
    ),
    collected: received
      .filter((payment) => payment.received_on! >= month)
      .reduce((sum, payment) => sum + payment.amount_centavos, 0),
  };
}

export const formatCentavos = (amount: number) =>
  new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(
    amount / 100,
  );

export function reminderText(tenant: RentTenant, amount: number, due: string) {
  return `Hi ${tenant.display_name}! Reminder lang po na ${formatCentavos(amount)} ang rent balance ninyo, due sa ${due}. Pakisabi po kapag nakapagbayad na. Salamat!`;
}
