"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { Listing } from "../lib/listings";
import type { AreaMapProps } from "./map-canvas";
import { useLanguage } from "./language";

const MapCanvas = dynamic(() => import("./map-canvas"), {
  ssr: false,
  loading: () => <div className="area-map skeleton-block" aria-busy="true" />,
});

function mapQuery(listing: Pick<Listing, "city" | "barangay" | "point">) {
  return listing.point
    ? `${listing.point.lat},${listing.point.lng}`
    : [listing.barangay, listing.city, "Philippines"]
        .filter(Boolean)
        .join(", ");
}

export function MapLinks({
  listing,
}: {
  listing: Pick<Listing, "city" | "barangay" | "point">;
}) {
  const query = encodeURIComponent(mapQuery(listing));
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap gap-2">
      <a
        className="button button-outline"
        href={`https://www.google.com/maps/search/?api=1&query=${query}`}
        rel="noreferrer"
        target="_blank"
      >
        {t("Buksan o i-share sa Google Maps", "View or share in Google Maps")}
      </a>
      <a
        className="button button-outline"
        href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
        rel="noreferrer"
        target="_blank"
      >
        {t("Directions sa area", "Directions to the area")}
      </a>
    </div>
  );
}

export function AreaMap(props: AreaMapProps) {
  return <MapCanvas {...props} />;
}

export function ListingLocationMap({ listing }: { listing: Listing }) {
  const { t } = useLanguage();
  const [showMap, setShow] = useState(false);
  return (
    <section className="panel section-panel">
      <h2>{t("Lokasyon sa mapa", "Location on the map")}</h2>
      <p className="muted">
        {t(
          "Approximate area lang. Tanungin ang owner para sa eksaktong address.",
          "Approximate area only. Ask the owner for the exact address.",
        )}
      </p>
      {!showMap && (
        <button
          className="button button-outline my-2"
          onClick={() => setShow(true)}
        >
          {t("I-load ang mapa", "Load map")}
        </button>
      )}
      {showMap &&
        (listing.point ? (
          <AreaMap point={listing.point} />
        ) : (
          <iframe
            className="area-map"
            title={t("Mapa ng area", "Area map")}
            loading="lazy"
            referrerPolicy="no-referrer"
            src={`https://maps.google.com/maps?output=embed&q=${encodeURIComponent(mapQuery(listing))}`}
          />
        ))}
      <MapLinks listing={listing} />
    </section>
  );
}
