"use client";

import type { FormState } from "../../components/owner-form";
import { demoStore, readDemoJson } from "../../lib/demo-store";

const role = demoStore("tuluyan-demo-role", true);
const applicant = demoStore("tuluyan-demo-applicant", true);
const accounts = demoStore("tuluyan-demo-accounts");
type Account = {
  email: string;
  salt: string;
  hash: string;
  role?: "owner" | "tenant";
};

export const useDemoRole = role.useValue;
export const demoRole = role.read;

export const useDemoApplicant = applicant.useValue;
export const demoApplicant = applicant.read;

export function setDemoRole(value: "owner" | "admin" | "tenant" | null) {
  if (value !== "tenant") applicant.write(null);
  role.write(value);
}

async function proof(password: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: new TextEncoder().encode(salt),
      iterations: 100_000,
    },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (part) =>
    part.toString(16).padStart(2, "0"),
  ).join("");
}

export async function authenticateDemo(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const email = String(form.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(form.get("password") ?? "");
  if (
    !email.endsWith("@example.test") ||
    password.length < 8 ||
    password.length > 256
  )
    return {
      error:
        "Gumamit ng @example.test email at demo password na 8 character o higit pa.",
    };

  try {
    const users = readDemoJson<Account[]>(accounts.read(), []);
    const member = users.find((account) => account.email === email);
    const accountRole =
      form.get("mode") === "signup"
        ? form.get("role") === "owner"
          ? "owner"
          : "tenant"
        : (member?.role ??
          (form.get("next") === "bookings" ? "tenant" : "owner"));
    if (form.get("mode") === "signup") {
      if (member) return { error: "May demo account na para sa email na ito." };
      const salt = crypto.randomUUID();
      const hash = await proof(password, salt);
      const latest = readDemoJson<Account[]>(accounts.read(), []);
      if (latest.some((account) => account.email === email))
        return { error: "May demo account na para sa email na ito." };
      accounts.write(
        JSON.stringify([...latest, { email, salt, hash, role: accountRole }]),
      );
    } else if (
      !member ||
      member.hash !== (await proof(password, member.salt))
    ) {
      return { error: "Pakisuri ang demo email at password." };
    }
    if (accountRole === "tenant") {
      applicant.write(email);
      setDemoRole("tenant");
    } else setDemoRole("owner");
    return { notice: "Naka-log in sa demo." };
  } catch {
    return {
      error:
        "Hindi ma-access ang demo account sa browser. Gumamit ng localhost o HTTPS.",
    };
  }
}
