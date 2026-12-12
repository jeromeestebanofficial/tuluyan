import { Copy } from "../../../components/language";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { bookingReturnPath } from "../../../lib/booking";
import { ownerClient } from "../../../src/lib/supabase-server";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner login",
  robots: { index: false },
};

export default async function OwnerLogin({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string;
    error?: string;
    next?: string;
    listing?: string;
    room?: string;
    bed?: string;
  }>;
}) {
  const client = await ownerClient();
  const query = await searchParams;
  const next =
    query.next === "bookings" || query.next === "admin"
      ? query.next
      : undefined;
  if (client) {
    const {
      data: { user },
      error,
    } = await client.auth.getUser();
    if (
      error &&
      error.name !== "AuthSessionMissingError" &&
      error.status !== 401 &&
      error.status !== 403
    )
      throw new Error("Could not check login session");
    if (user)
      redirect(
        next === "admin"
          ? "/admin/"
          : next === "bookings"
            ? bookingReturnPath(query.listing, query.room, query.bed)
            : "/owner/",
      );
  }
  const signup = query.mode === "signup";
  return (
    <div className="shell inner-page">
      <section className="panel section-panel owner-auth">
        <h1>
          {signup ? (
            <Copy text={"Gumawa ng account"} />
          ) : (
            <Copy text={"Mag-log in"} />
          )}
        </h1>
        {query.error === "confirm" && (
          <p className="form-error mt-3" role="alert">
            <Copy
              text={
                "Hindi nakumpirma ang email. Buksan ang pinakabagong link sa browser na ginamit sa pag-sign up."
              }
            />
          </p>
        )}
        {!client && (
          <p className="demo-banner mt-3">
            <Copy
              text={
                "Demo lang. Gumamit ng fictional @example.test email at sample password. Dito lang sa browser ang account at shared demo records."
              }
            />
          </p>
        )}
        <LoginForm
          key={String(signup)}
          signup={signup}
          demo={!client}
          next={next}
          listing={query.listing}
          room={query.room}
          bed={query.bed}
        />
        <Link
          className="text-link mt-4"
          href={`/owner/login/?${new URLSearchParams({ ...(signup ? {} : { mode: "signup" }), ...(next ? { next } : {}), ...(query.listing ? { listing: query.listing } : {}), ...(query.room ? { room: query.room } : {}), ...(query.bed ? { bed: query.bed } : {}) })}`}
        >
          {signup ? (
            <Copy text={"May account na? Mag-log in"} />
          ) : (
            <Copy text={"Bagong owner? Gumawa ng account"} />
          )}
        </Link>
      </section>
    </div>
  );
}
