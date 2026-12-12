"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "../../components/language";
import {
  LayoutDashboard,
  House,
  CalendarDays,
  UserRound,
  Wallet,
  MessageSquare,
  Stats,
} from "../../components/solar-icons";

export function OwnerNav() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const links = [
    ["/owner/", t("Dashboard"), LayoutDashboard],
    ["/owner/#owner-properties", t("Mga listing", "Listings"), House],
    ["/owner/bookings/", t("Bookings"), CalendarDays],
    ["/owner/tenants/#tenant-records", t("Mga tenant", "Tenants"), UserRound],
    ["/owner/tenants/#rent-tracker", t("Renta", "Rent"), Wallet],
    ["/notifications/", t("Mga mensahe", "Messages"), MessageSquare],
    ["/owner/stats/", t("Stats"), Stats],
  ] as const;
  return (
    <nav
      className="owner-sidebar"
      aria-label={t("Menu ng owner", "Owner navigation")}
    >
      <p>{t("Pamamahala ng owner", "Owner workspace")}</p>
      {links.map(([href, label, Icon]) => (
        <Link
          key={href}
          href={href}
          aria-current={
            href === pathname || href === `${pathname}/` ? "page" : undefined
          }
        >
          <Icon size={20} aria-hidden="true" /> {label}
        </Link>
      ))}
    </nav>
  );
}
