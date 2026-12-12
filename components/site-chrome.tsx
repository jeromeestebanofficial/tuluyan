import { House, Search, LayoutDashboard } from "lucide-react";
import Link from "next/link";
import { supabaseConfig } from "../src/lib/supabase";

export function Header() {
  return (
    <header className="site-header">
      <div className="shell flex min-h-17 items-center justify-between gap-2">
        <Link href="/" className="wordmark">
          <span className="brand-mark">
            <House size={19} aria-hidden="true" />
          </span>
          Tuluyan<span className="brand-dot">.</span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-1 sm:gap-3"
        >
          <Link className="nav-link" href="/">
            <Search size={16} aria-hidden="true" /> Explore
          </Link>
          <Link className="nav-link nav-owner" href="/owner/">
            <LayoutDashboard size={16} aria-hidden="true" /> Owner
            <span className="hidden sm:inline"> dashboard</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <p>
          <strong>Tuluyan.</strong> Cabanatuan, Nueva Ecija
        </p>
        {!supabaseConfig() && <p>Demo lang · Fictional ang listings.</p>}
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4">
          <Link className="text-link" href="/privacy/">Privacy</Link>
          <Link className="text-link" href="/terms/">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
