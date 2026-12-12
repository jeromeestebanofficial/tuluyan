import { redirect } from "next/navigation";
import type { EntryProps } from "../../../components/account-entry";
import { accountHref, accountQuery } from "../../../lib/account";

export default async function OwnerLogin({ searchParams }: EntryProps) {
  const values = await searchParams;
  const query = accountQuery({
    get: (key) => values[key as keyof typeof values],
  });
  const path = values.mode === "signup" ? "/signup/" : "/login/";
  redirect(accountHref(path, { next: "owner", ...query }));
}
