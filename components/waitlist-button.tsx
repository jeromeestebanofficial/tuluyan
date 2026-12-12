"use client";

import { demoStore } from "../lib/demo-store";
import { readSlugs, toggleWaitlist } from "../lib/saved-listings";
import { useLanguage } from "./language";
import { Bell } from "./solar-icons";

const waitlist = demoStore("tuluyan-waitlist");

export function WaitlistButton({ slug }: { slug: string }) {
  const { t } = useLanguage();
  const selected = readSlugs(waitlist.useValue()).includes(slug);
  return (
    <div className="grid gap-2">
      <button
        type="button"
        className="button button-primary"
        aria-pressed={selected}
        onClick={() => {
          try {
            waitlist.write(
              JSON.stringify(toggleWaitlist(readSlugs(waitlist.read()), slug)),
            );
          } catch {}
        }}
      >
        <Bell size={18} aria-hidden="true" />{" "}
        {selected
          ? t("Nasa waitlist ka na", "You are on the waitlist")
          : t("Abisuhan ako kapag may bakante", "Notify me when a bed opens")}
      </button>
      <p className="muted text-sm" role="status">
        {selected
          ? t(
              "Naka-save ito sa device na ito. I-check muli ang listing para sa bagong bakante.",
              "Saved on this device. Check this listing again for new vacancies.",
            )
          : t(
              "Puno pa ang listing na ito, kaya hindi muna puwedeng mag-reserve.",
              "This listing is full, so reservations are paused for now.",
            )}
      </p>
    </div>
  );
}
