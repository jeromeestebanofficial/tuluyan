import { BadgeCheck, BedDouble, Image as ImageIcon, LampFloor } from "lucide-react";
import type { listings } from "../lib/mock-data";

type Theme = (typeof listings)[number]["theme"];

export function RoomPlaceholder({ theme }: { theme: Theme }) {
  return (
    <div className={`room-image room-image--${theme}`}>
      <div className="room-window" aria-hidden="true" />
      <div className="room-rug" aria-hidden="true" />
      <BedDouble className="room-bed" aria-hidden="true" strokeWidth={1.15} />
      <LampFloor className="room-lamp" aria-hidden="true" strokeWidth={1.15} />
      <span className="photo-label"><ImageIcon size={13} aria-hidden="true" /> Photo placeholder</span>
    </div>
  );
}

export function VerifiedBadge() {
  return (
    <span className="pill verified" title="Admin visited in person (demo)">
      <BadgeCheck size={15} aria-hidden="true" /> Verified
    </span>
  );
}
