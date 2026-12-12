"use client";

import { useRef } from "react";
import {
  House,
  Search,
  Heart,
  CalendarDays,
  Bell,
  UserRound,
} from "./solar-icons";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DemoNotificationCount } from "./demo-notification-count";
import { useLanguage } from "./language";
import { supabaseConfig } from "../src/lib/supabase";
import type { AccountRole } from "../lib/account";
import { setDemoRole, useDemoRole } from "../app/owner/demo-auth";
import { signOut } from "../app/owner/auth-actions";

export function Header({
  unread,
  role,
  initial,
  demo,
}: {
  unread: number;
  role: AccountRole | null;
  initial?: string;
  demo: boolean;
}) {
  const { language, setLanguage, syncFailed, t } = useLanguage();
  const path = usePathname();
  const router = useRouter();
  const demoRole = useDemoRole();
  const account = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const currentRole =
    demo && demoRole ? (demoRole === "tenant" ? "student" : demoRole) : role;
  const roleLabel =
    currentRole === "admin"
      ? "Admin"
      : currentRole === "owner"
        ? "Owner"
        : "Student";
  const links = [
    ["/#search", "/", t("Hanap", "Search"), Search],
    ["/favorites/", "/favorites/", t("Paborito", "Favorites"), Heart],
    ["/bookings/", "/bookings/", t("Bookings"), CalendarDays],
    ["/notifications/", "/notifications/", t("Mensahe", "Messages"), Bell],
  ] as const;

  function closeMenu() {
    if (account.current) account.current.open = false;
  }

  return (
    <header className="site-header">
      <div className="shell header-row">
        <Link href="/" className="wordmark">
          <span className="brand-mark">
            <House size={21} aria-hidden="true" />
          </span>
          Tuluyan<span className="brand-dot">.</span>
        </Link>
        <nav
          className="browse-nav"
          aria-label={t("Pangunahing menu", "Main navigation")}
        >
          {links.map(([href, active, label, Icon]) => (
            <Link
              href={href}
              key={href}
              aria-label={
                href === "/notifications/"
                  ? t("Mensahe at abiso", "Messages and notifications")
                  : undefined
              }
              aria-current={
                path === active || (active !== "/" && `${path}/` === active)
                  ? "page"
                  : undefined
              }
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
              {href === "/notifications/" &&
                (demo ? (
                  <DemoNotificationCount />
                ) : (
                  unread > 0 && (
                    <span className="notification-count">{unread}</span>
                  )
                ))}
            </Link>
          ))}
        </nav>
        <label className="language-picker">
          <span className="sr-only">{t("Wika", "Language")}</span>
          <select
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value === "en" ? "en" : "fil")
            }
          >
            <option value="fil" lang="fil">
              FIL
            </option>
            <option value="en" lang="en">
              EN
            </option>
          </select>
        </label>
        {currentRole ? (
          <details
            className="account-menu"
            ref={account}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget))
                closeMenu();
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                closeMenu();
                trigger.current?.focus();
              }
            }}
          >
            <summary
              ref={trigger}
              aria-label={t("Menu ng account", "Account menu")}
            >
              <span className="avatar">
                {initial || <UserRound size={20} aria-hidden="true" />}
              </span>
              <span>{roleLabel}</span>
            </summary>
            <div className="account-popover panel">
              <Link href="/bookings/" onClick={closeMenu}>
                {t("Mga booking ko", "My bookings")}
              </Link>
              {currentRole === "owner" && (
                <Link href="/owner/" onClick={closeMenu}>
                  {t("Owner dashboard")}
                </Link>
              )}
              {currentRole === "admin" && (
                <Link href="/admin/" onClick={closeMenu}>
                  {t("Admin panel")}
                </Link>
              )}
              <Link href="/account/" onClick={closeMenu}>
                {t("Mga setting", "Settings")}
              </Link>
              {demo ? (
                <button
                  type="button"
                  onClick={() => {
                    setDemoRole(null);
                    closeMenu();
                    router.push("/login/");
                  }}
                >
                  {t("Mag-sign out", "Sign out")}
                </button>
              ) : (
                <form action={signOut}>
                  <button>{t("Mag-sign out", "Sign out")}</button>
                </form>
              )}
            </div>
          </details>
        ) : (
          <div className="header-auth">
            <Link className="button button-outline" href="/login/">
              {t("Mag-sign in", "Sign in")}
            </Link>
            <Link className="button button-primary" href="/signup/">
              {t("Gumawa ng account", "Create account")}
            </Link>
          </div>
        )}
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
          <Link href="/owner/post/">
            {t("Mag-post ng bedspace", "List a bedspace")}
          </Link>
          <Link href="/privacy/">{t("Privacy")}</Link>
          <Link href="/terms/">{t("Terms")}</Link>
        </nav>
        {!supabaseConfig() && <p>{t("Demo lang · Fictional ang listings.")}</p>}
      </div>
    </footer>
  );
}
