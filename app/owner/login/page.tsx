import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ownerClient } from "../../../src/lib/supabase-server";
import { BackendMissing } from "../owner-parts";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner login",
  robots: { index: false },
};

export default async function OwnerLogin({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; error?: string }>;
}) {
  const client = await ownerClient();
  if (!client) return <BackendMissing />;

  const [
    {
      data: { user },
    },
    query,
  ] = await Promise.all([client.auth.getUser(), searchParams]);
  if (user) redirect("/owner/");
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
        <LoginForm key={String(signup)} signup={signup} />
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
