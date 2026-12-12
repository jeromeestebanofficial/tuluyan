import type { Metadata } from "next";
import { ArrowUpRight, House, MapPin } from "lucide-react";
import Link from "next/link";
import { VacancyControls } from "../../components/vacancy-controls";
import { demoMonth, demoTenants, formatPrice, ownerHouse } from "../../lib/mock-data";

export const metadata: Metadata = { title: "Owner dashboard" };

export default function OwnerDashboard() {
  const paid = demoTenants.filter((tenant) => tenant.paid);
  const expected = demoTenants.reduce((total, tenant) => total + tenant.amount, 0);
  const collected = paid.reduce((total, tenant) => total + tenant.amount, 0);
  const percent = Math.round((collected / expected) * 100);

  return (
    <div className="shell inner-page dashboard">
      <div className="dashboard-header">
        <h1>Owner dashboard</h1>
        <p className="muted mt-1">Demo records for {demoMonth}</p>
      </div>
      <div className="dashboard-grid">
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel section-panel my-house" aria-labelledby="house-title">
            <h2 id="house-title" className="flex items-center gap-2"><House size={21} aria-hidden="true" /> My house</h2>
            <p className="house-name mt-3">{ownerHouse.name}</p>
            <p className="mt-1 flex items-center gap-2 text-sm"><MapPin size={16} aria-hidden="true" /> Brgy. {ownerHouse.barangay}, Cabanatuan</p>
            <Link className="button mt-4" href={`/listings/${ownerHouse.slug}/`}>View listing <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </section>
          <VacancyControls />
        </div>
        <div className="grid min-w-0 content-start gap-5">
          <section className="panel section-panel" aria-labelledby="rent-title">
            <h2 id="rent-title">Rent this month</h2>
            <div className="rent-summary">
              <div><p>Collected</p><strong>{formatPrice(collected)}</strong></div>
              <div><p>Expected</p><strong>{formatPrice(expected)}</strong></div>
              <div><p>Still due</p><strong>{formatPrice(expected - collected)}</strong></div>
            </div>
            <progress className="rent-progress" value={collected} max={expected} aria-label="Share of expected rent collected" />
            <p className="muted text-sm">{percent}% collected · {paid.length} of {demoTenants.length} tenants paid</p>
          </section>
          <section className="panel section-panel" aria-labelledby="tenants-title">
            <h2 id="tenants-title">Tenants</h2>
            <table className="tenants-table">
              <thead><tr><th scope="col">Tenant</th><th scope="col">Rent</th><th scope="col">Status</th></tr></thead>
              <tbody>
                {demoTenants.map((tenant) => (
                  <tr key={tenant.id}>
                    <th scope="row">{tenant.name}<span className="block text-xs font-normal muted">Room {tenant.room}</span></th>
                    <td>{formatPrice(tenant.amount)}</td>
                    <td><span className={`pill ${tenant.paid ? "vacancy" : "due"}`}>{tenant.paid ? "Paid" : "Due"}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </div>
  );
}
