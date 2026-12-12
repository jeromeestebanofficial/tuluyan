"use client";

import { OwnerForm, SaveButton } from "../../../components/owner-form";
import { authenticate } from "../auth-actions";

export function LoginForm({ signup }: { signup: boolean }) {
  return (
    <OwnerForm action={authenticate} className="mt-4">
      {(pending) => (
        <>
          <input
            type="hidden"
            name="mode"
            value={signup ? "signup" : "login"}
          />
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              maxLength={254}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              required
              minLength={signup ? 8 : undefined}
              maxLength={256}
              autoComplete={signup ? "new-password" : "current-password"}
            />
          </label>
          <SaveButton pending={pending}>
            {signup ? "Gumawa ng account" : "Mag-log in"}
          </SaveButton>
        </>
      )}
    </OwnerForm>
  );
}
