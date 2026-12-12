"use client";

import { Copy } from "../../../components/language";
import { OwnerForm, SaveButton } from "../../../components/owner-form";
import { bookingReturnPath } from "../../../lib/booking";
import { useRouter } from "next/navigation";
import { authenticateDemo } from "../demo-auth";
import { authenticate } from "../auth-actions";

export function LoginForm({
  signup,
  demo = false,
  next,
  listing,
  room,
  bed,
}: {
  signup: boolean;
  demo?: boolean;
  next?: "admin" | "bookings";
  listing?: string;
  room?: string;
  bed?: string;
}) {
  const router = useRouter();
  const action: typeof authenticate = async (state, form) => {
    const result = await authenticateDemo(state, form);
    if (result.notice)
      router.push(
        next === "bookings" ? bookingReturnPath(listing, room, bed) : "/owner/",
      );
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
          {next && <input type="hidden" name="next" value={next} />}
          {listing && <input type="hidden" name="listing" value={listing} />}
          {room && <input type="hidden" name="room" value={room} />}
          {bed && <input type="hidden" name="bed" value={bed} />}
          <label>
            <Copy text={"Email"} />
            <input
              type="email"
              name="email"
              required
              autoComplete={demo ? "off" : "email"}
              maxLength={254}
            />
          </label>
          <label>
            <Copy text={"Password"} />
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
            {signup ? (
              <Copy text={"Gumawa ng account"} />
            ) : (
              <Copy text={"Mag-log in"} />
            )}
          </SaveButton>
        </>
      )}
    </OwnerForm>
  );
}
