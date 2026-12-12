"use client";

import Link from "next/link";
import { Map, Overlay, ZoomControl } from "pigeon-maps";
import { useState } from "react";
import type { Listing } from "../lib/listings";
import { approximatePoint, type Point } from "../lib/map";
import { useLanguage } from "./language";
import { MapPin } from "./solar-icons";

type MapItem = Pick<Listing, "slug" | "name" | "point">;
export type AreaMapProps = {
  listings?: MapItem[];
  onPick?: (point: Point) => void;
  point?: Point | null;
};

function tiles(x: number, y: number, z: number) {
  return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

export default function MapCanvas({
  listings = [],
  onPick,
  point,
}: AreaMapProps) {
  const { t } = useLanguage();
  const [zoom, setZoom] = useState(point ? 10 : 6);
  const [selected, setSelected] = useState<string[]>([]);
  const clusters = new globalThis.Map<
    string,
    { point: Point; slugs: string[] }
  >();
  const precision = Math.pow(2, zoom - 6);
  for (const item of listings) {
    if (!item.point) continue;
    const key = `${Math.round(item.point.lat * precision)}:${Math.round(item.point.lng * precision)}`;
    const group = clusters.get(key) ?? { point: item.point, slugs: [] };
    group.slugs.push(item.slug);
    clusters.set(key, group);
  }

  return (
    <div>
      <div
        className="area-map"
        aria-label={t("Mapa ng approximate area", "Approximate area map")}
      >
        <Map
          provider={tiles}
          height={320}
          minZoom={4}
          maxZoom={15}
          defaultCenter={point ? [point.lat, point.lng] : [12.5, 122]}
          defaultZoom={zoom}
          zoom={zoom}
          onBoundsChanged={(bounds) => setZoom(bounds.zoom)}
          animate={false}
          metaWheelZoom
          twoFingerDrag
          attributionPrefix={false}
          metaWheelZoomWarning={t(
            "Pindutin ang Ctrl habang nagso-scroll para mag-zoom.",
            "Hold Ctrl while scrolling to zoom.",
          )}
          twoFingerDragWarning={t(
            "Gumamit ng dalawang daliri para igalaw ang mapa.",
            "Use two fingers to move the map.",
          )}
          attribution={
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noreferrer"
            >
              © OpenStreetMap
            </a>
          }
          onClick={({ latLng: [lat, lng] }) => {
            const snapped = approximatePoint(lat, lng);
            if (snapped) onPick?.(snapped);
          }}
        >
          <ZoomControl />
          {point && (
            <Overlay anchor={[point.lat, point.lng]} offset={[23, 23]}>
              <span
                className="area-circle"
                title={t("Approximate area", "Approximate area")}
              >
                <MapPin />
              </span>
            </Overlay>
          )}
          {[...clusters].map(([key, cluster]) => (
            <Overlay
              key={key}
              anchor={[cluster.point.lat, cluster.point.lng]}
              offset={[22, 22]}
            >
              <button
                type="button"
                className="map-cluster"
                onClick={(event) => {
                  event.stopPropagation();
                  setSelected(cluster.slugs);
                }}
                aria-label={t(
                  `${cluster.slugs.length} listing sa area`,
                  `${cluster.slugs.length} listing(s) in the area`,
                )}
              >
                <MapPin size={18} />
                {cluster.slugs.length}
              </button>
            </Overlay>
          ))}
        </Map>
      </div>
      {!!selected.length && (
        <ul className="map-results">
          {listings
            .filter(({ slug }) => selected.includes(slug))
            .map((item) => (
              <li key={item.slug}>
                <Link className="text-link" href={`/listings/${item.slug}/`}>
                  {item.name}
                </Link>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
