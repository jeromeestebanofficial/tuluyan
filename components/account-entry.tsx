import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "../app/owner/login/login-form";
import {
  accountDestination,
  accountHref,
  accountQuery,
  type AccountQuery,
} from "../lib/account";
import { getAccountRole } from "../src/lib/account";
import { ownerClient } from "../src/lib/supabase-server";
import { Copy } from "./language";
import { House } from "./solar-icons";

export type EntryProps = {
  searchParams: Promise<AccountQuery & { error?: string; mode?: string }>;
};

export async function AccountEntry({
  signup,
  searchParams,
}: EntryProps & { signup: boolean }) {
  const values = await searchParams;
  const query = accountQuery({
    get: (key) => values[key as keyof typeof values],
  });
  const client = await ownerClient();
  if (client) {
    const { data } = await client.auth.getUser();
    if (data.user)
      redirect(
        accountDestination(await getAccountRole(client, data.user), query),
      );
  }
  return (
    <div className="shell inner-page auth-page">
      <section
        className="panel section-panel owner-auth"
        aria-labelledby="auth-title"
      >
        <span className="brand-mark" aria-hidden="true">
          <House size={23} />
        </span>
        <h1 id="auth-title">
          <Copy
            text={signup ? "Gumawa ng account" : "Mag-sign in"}
            en={signup ? "Create an account" : "Sign in"}
          />
        </h1>
        <p className="muted">
          <Copy
            text={
              signup
                ? "Piliin kung naghahanap ka ng bedspace o nagpapaupa."
                : "Balikan ang iyong mga booking at account."
            }
            en={
              signup
                ? "Choose whether you’re looking for a bedspace or renting one out."
                : "Access your bookings and account."
            }
          />
        </p>
        {values.error === "confirm" && (
          <p className="form-error mt-3" role="alert">
            <Copy
              text="Hindi nakumpirma ang pag-sign in. Subukan ulit o gamitin ang pinakabagong link sa email."
              en="Sign-in could not be confirmed. Try again or use the latest link in your email."
            />
          </p>
        )}
        {!client && (
          <p className="demo-banner">
            <Copy
              text="Demo lang. Gumamit ng @example.test na email at sample password. Email lang ang available sa demo."
              en="Demo only. Use an @example.test email and a sample password. The demo supports email only."
            />
          </p>
        )}
        <LoginForm
          key={String(signup)}
          signup={signup}
          demo={!client}
          query={query}
        />
        <Link
          className="text-link mt-4"
          href={accountHref(signup ? "/login/" : "/signup/", query)}
        >
          <Copy
            text={
              signup
                ? "May account na? Mag-sign in"
                : "Bagong user? Gumawa ng account"
            }
            en={
              signup
                ? "Already have an account? Sign in"
                : "New here? Create an account"
            }
          />
        </Link>
      </section>
    </div>
  );
}
