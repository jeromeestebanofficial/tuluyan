"use client";

import {
  House,
  Search,
  LayoutDashboard,
  Plus,
  UserRound,
  Bell,
} from "./solar-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DemoNotificationCount } from "./demo-notification-count";
import { useLanguage } from "./language";
import { supabaseConfig } from "../src/lib/supabase";

export function Header({ unread = 0 }: { unread?: number }) {
  const { language, setLanguage, syncFailed, t } = useLanguage();
  return (
    <>
      <header className="site-header">
        <div className="shell header-row">
          <Link href="/" className="wordmark">
            <span className="brand-mark">
              <House size={19} aria-hidden="true" />
            </span>
            Tuluyan<span className="brand-dot">.</span>
          </Link>
          <Navigation className="desktop-nav" />
          <Link
            className="notification-link"
            href="/notifications/"
            aria-label={t("Notifications")}
          >
            <Bell size={22} />
            {supabaseConfig() ? (
              Boolean(unread) && (
                <span className="notification-count">{unread}</span>
              )
            ) : (
              <DemoNotificationCount />
            )}
          </Link>
          <label className="language-picker">
            <span className="sr-only">{t("Wika", "Language")}</span>
            <select
              value={language}
              onChange={(event) =>
                setLanguage(event.target.value === "en" ? "en" : "fil")
              }
            >
              <option value="fil" lang="fil">
                Filipino
              </option>
              <option value="en" lang="en">
                English
              </option>
            </select>
          </label>
        </div>
        {syncFailed && (
          <p className="shell muted text-sm" role="status">
            {t(
              "Na-save ang wika sa device. Hindi ito na-sync sa account.",
              "Language saved on this device. Account sync failed.",
            )}
          </p>
        )}
      </header>
      <Navigation className="mobile-nav" />
    </>
  );
}

function Navigation({ className }: { className: string }) {
  const { t } = useLanguage();
  const path = usePathname();
  const active = path.startsWith("/owner/post")
    ? "/owner/post/"
    : path.startsWith("/owner/") && !path.startsWith("/owner/login")
      ? "/owner/"
      : path.startsWith("/account") ||
          path.startsWith("/bookings") ||
          path.startsWith("/notifications") ||
          path.startsWith("/owner/login")
        ? "/account/"
        : path === "/" || path.startsWith("/listings/")
          ? "/"
          : "";
  const links = [
    ["/", t("Hanap", "Search"), Search],
    ["/owner/post/", t("I-post", "Post"), Plus],
    ["/owner/", t("Dashboard"), LayoutDashboard],
    ["/account/", t("Account", "Account"), UserRound],
  ] as const;
  return (
    <nav className={className} aria-label={t("Main navigation")}>
      {links.map(([href, label, Icon]) => (
        <Link
          key={href}
          href={href}
          aria-current={active === href ? "page" : undefined}
        >
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p>
          <strong>Tuluyan.</strong> {t("Pilipinas", "Philippines")}
        </p>
        <p className="icon-credit">
          <a href="https://icon-sets.iconify.design/solar/">
            Solar · 480 Design
          </a>{" "}
          · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </p>
        <nav className="footer-links" aria-label={t("Legal")}>
          <Link href="/privacy/">{t("Privacy")}</Link>
          <Link href="/terms/">{t("Terms")}</Link>
        </nav>
        {!supabaseConfig() && <p>{t("Demo lang · Fictional ang listings.")}</p>}
      </div>
    </footer>
  );
}
