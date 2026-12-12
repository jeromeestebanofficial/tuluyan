"use client";

import { OwnerForm, SaveButton } from "../../../components/owner-form";
import { useRouter } from "next/navigation";
import { authenticateDemo } from "../demo-auth";
import { authenticate } from "../auth-actions";

export function LoginForm({ signup, demo = false, admin = false }: { signup: boolean; demo?: boolean; admin?: boolean }) {
  const router = useRouter();
  const action: typeof authenticate = async (state, form) => {
    const result = await authenticateDemo(state, form);
    if (result.notice) router.push("/owner/");
    return result;
  };
  return (
    <OwnerForm action={demo ? action : authenticate} className="mt-4">
      {(pending) => (
        <>
          <input
            type="hidden"
            name="mode"
            value={signup ? "signup" : "login"}
          />
          {admin && <input type="hidden" name="next" value="admin" />}
          <label>
            Email
            <input
              type="email"
              name="email"
              required
              autoComplete={demo ? "off" : "email"}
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
              autoComplete={demo || signup ? "new-password" : "current-password"}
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
