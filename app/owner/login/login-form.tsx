"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy } from "../../../components/language";
import { OwnerForm, SaveButton } from "../../../components/owner-form";
import { accountDestination, type AccountQuery } from "../../../lib/account";
import { authenticateDemo, demoRole } from "../demo-auth";
import { authenticate } from "../auth-actions";

export function LoginForm({
  signup,
  demo,
  query,
}: {
  signup: boolean;
  demo: boolean;
  query: AccountQuery;
}) {
  const router = useRouter();
  const [role, setRole] = useState(
    query.next === "owner" ? "owner" : "student",
  );
  const action: typeof authenticate = async (state, form) => {
    const result = await authenticateDemo(state, form);
    if (result.notice)
      router.push(
        accountDestination(demoRole() === "owner" ? "owner" : "student", query),
      );
    return result;
  };
  const fields = (
    <>
      <input type="hidden" name="mode" value={signup ? "signup" : "login"} />
      <input type="hidden" name="role" value={role} />
      {Object.entries(query).map(([name, value]) => (
        <input type="hidden" name={name} key={name} value={value} />
      ))}
    </>
  );
  return (
    <div className="auth-fields">
      {signup && (
        <fieldset>
          <legend>
            <Copy text="Uri ng account" en="Account type" />
          </legend>
          <div className="auth-role-options">
            {["student", "owner"].map((item) => (
              <label key={item}>
                <input
                  type="radio"
                  name="account-role"
                  value={item}
                  checked={role === item}
                  onChange={() => setRole(item)}
                />
                <strong>{item === "student" ? "Student" : "Owner"}</strong>
                <small>
                  <Copy
                    text={
                      item === "student"
                        ? "Maghanap ng bedspace"
                        : "Magpaupa ng bedspace"
                    }
                    en={
                      item === "student" ? "Find a bedspace" : "List a bedspace"
                    }
                  />
                </small>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {!demo && (
        <>
          <OwnerForm action={authenticate}>
            {(pending) => (
              <>
                {fields}
                <input type="hidden" name="provider" value="google" />
                <button className="button button-outline" disabled={pending}>
                  <Copy
                    text="Magpatuloy gamit ang Google"
                    en="Continue with Google"
                  />
                </button>
              </>
            )}
          </OwnerForm>
          <p className="auth-divider muted">
            <Copy text="o gamit ang email" en="or use email" />
          </p>
        </>
      )}
      <OwnerForm action={demo ? action : authenticate}>
        {(pending) => (
          <>
            {fields}
            <label>
              <Copy text="Email" />
              <input
                type="email"
                name="email"
                required
                autoComplete={demo ? "off" : "email"}
                maxLength={254}
              />
            </label>
            <label>
              <Copy text="Password" />
              <input
                type="password"
                name="password"
                required
                minLength={signup ? 8 : undefined}
                maxLength={256}
                autoComplete={
                  demo || signup ? "new-password" : "current-password"
                }
              />
            </label>
            <SaveButton pending={pending}>
              <Copy
                text={signup ? "Gumawa ng account" : "Mag-sign in"}
                en={signup ? "Create account" : "Sign in"}
              />
            </SaveButton>
          </>
        )}
      </OwnerForm>
    </div>
  );
}
