import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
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
  searchParams: Promise<{ mode?: string; error?: string; next?: string }>;
}) {
  const client = await ownerClient();
  const query = await searchParams;
  if (client) {
    const { data: { user }, error } = await client.auth.getUser();
    if (error && error.name !== "AuthSessionMissingError" && error.status !== 401 && error.status !== 403)
      throw new Error("Could not check login session");
    if (user) redirect(query.next === "admin" ? "/admin/" : "/owner/");
  }
  const signup = query.mode === "signup";
  return (
    <div className="shell inner-page">
      <section className="panel section-panel owner-auth">
        <h1>{signup ? "Gumawa ng owner account" : "Owner login"}</h1>
        {query.error === "confirm" && (
          <p className="form-error mt-3" role="alert">
            Hindi nakumpirma ang email. Buksan ang pinakabagong link sa browser
            na ginamit sa pag-sign up.
          </p>
        )}
        {!client && <p className="demo-banner mt-3">
          Demo lang. Gumamit ng fictional @example.test email at sample password.
          Dito lang sa browser ang account at shared demo records.
        </p>}
        <LoginForm key={String(signup)} signup={signup} demo={!client} admin={query.next === "admin"} />
        <Link
          className="text-link mt-4"
          href={signup ? "/owner/login/" : "/owner/login/?mode=signup"}
        >
          {signup
            ? "May account na? Mag-log in"
            : "Bagong owner? Gumawa ng account"}
        </Link>
      </section>
    </div>
  );
}
