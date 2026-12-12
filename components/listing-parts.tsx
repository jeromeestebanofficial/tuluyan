"use client";

import { useState } from "react";
import {
  BadgeCheck,
  BedDouble,
  Image as ImageIcon,
  LampFloor,
} from "lucide-react";
import Image from "next/image";
import { formatDate, type Listing } from "../lib/listings";
import { isStale } from "../lib/vacancy";

type Theme = Listing["theme"];

export function RoomPlaceholder({ theme }: { theme: Theme }) {
  return (
    <div className={`room-image room-image--${theme}`}>
      <div className="room-window" aria-hidden="true" />
      <div className="room-rug" aria-hidden="true" />
      <BedDouble className="room-bed" aria-hidden="true" strokeWidth={1.15} />
      <LampFloor className="room-lamp" aria-hidden="true" strokeWidth={1.15} />
      <span className="photo-label">
        <ImageIcon size={13} aria-hidden="true" /> Photo placeholder
      </span>
    </div>
  );
}

export function VerifiedBadge({ demo = false }: { demo?: boolean }) {
  return (
    <span className="pill verified" title={demo ? "Fictional demo visit" : "Admin visited in person"}>
      <BadgeCheck size={15} aria-hidden="true" /> {demo ? "Demo verified" : "Verified"}
    </span>
  );
}

export function ListingPhoto({
  photo,
  theme,
  eager = false,
}: {
  photo?: { url: string; alt: string };
  eager?: boolean;
  theme: Theme;
}) {
  const [failed, setFailed] = useState<string>();
  return photo && failed !== photo.url ? (
    <Image
      className="property-image"
      src={photo.url}
      alt={photo.alt}
      width={800}
      height={530}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      onError={() => setFailed(photo.url)}
      unoptimized
    />
  ) : (
    <RoomPlaceholder theme={theme} />
  );
}

export function Confirmation({
  confirmed,
  now,
}: {
  confirmed: string | null;
  now: number;
}) {
  return confirmed ? (
    <>
      <span>
        Last confirmed <time dateTime={confirmed}>{formatDate(confirmed)}</time>
      </span>
      {isStale(confirmed, now) && (
        <span className="pill due">Stale · Lagpas 45 araw</span>
      )}
    </>
  ) : (
    <span>Wala pang kumpirmasyon</span>
  );
}
