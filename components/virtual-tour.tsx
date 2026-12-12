"use client";

import { useEffect, useRef, useState } from "react";
import type { Listing } from "../lib/listings";
import { useLanguage } from "./language";
import { ListingPhoto } from "./listing-parts";
import { Image as GalleryIcon } from "./solar-icons";
import "pannellum/build/pannellum.css";

declare global {
  interface Window {
    pannellum?: {
      viewer(
        container: HTMLElement,
        config: Record<string, unknown>,
      ): {
        on(event: "error", handler: () => void): void;
        destroy(): void;
      };
    };
  }
}

type Photo = NonNullable<Listing["photos"]>[number];

export function VirtualTour({ listing }: { listing: Listing }) {
  const { t } = useLanguage();
  const photos = listing.photos ?? [];
  const [selected, setSelected] = useState(0);
  const photo = photos[selected] ?? photos[0];
  return (
    <section
      className="tour-gallery"
      aria-label={t("Virtual tour gallery", "Virtual tour gallery")}
    >
      <div className="detail-photo">
        <ListingPhoto photo={photo} theme={listing.theme} eager />
      </div>
      {photo?.roomLabel && <p className="muted mt-1">{photo.roomLabel}</p>}
      {photo?.panorama && <Panorama key={photo.url} photo={photo} />}
      {photos.length > 1 && (
        <div className="tour-thumbs" aria-label={t("Mga photo", "Photos")}>
          {photos.map((item, index) => (
            <button
              className="tour-thumb"
              type="button"
              key={item.url}
              onClick={() => setSelected(index)}
              aria-pressed={index === selected}
              aria-label={item.roomLabel || item.alt || `Photo ${index + 1}`}
            >
              <ListingPhoto photo={item} theme={listing.theme} />
              <span>
                {item.roomLabel || `${index + 1}`}
                {item.panorama && " · 360°"}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

function Panorama({ photo }: { photo: Photo }) {
  const { t, language } = useLanguage();
  const node = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!show || !node.current) return;
    const container = node.current;
    let cancelled = false;
    let viewer:
      ReturnType<NonNullable<Window["pannellum"]>["viewer"]> | undefined;
    void import("pannellum")
      .then(() => {
        if (cancelled) return;
        viewer = window.pannellum?.viewer(container, {
          type: "equirectangular",
          panorama: photo.url,
          autoLoad: true,
          autoRotate: false,
          showFullscreenCtrl: true,
          mouseZoom: false,
          friction: 1,
          strings:
            language === "fil"
              ? {
                  loadButtonLabel: "I-load ang panorama",
                  loadingLabel: "Nilo-load…",
                  bylineLabel: "Ni %s",
                  noPanoramaError: "Walang panorama na makikita.",
                  webglError: "Hindi available ang 360° sa browser na ito.",
                  genericWebGLError: "Hindi mabuksan ang panorama.",
                  textureSizeError: "Masyadong malaki ang panorama.",
                  unknownError: "Hindi mabuksan ang panorama.",
                  fileAccessError: "Hindi mabuksan ang panorama.",
                  malformedURLError: "Hindi mabuksan ang panorama.",
                }
              : undefined,
        });
        if (!viewer) setError(true);
        viewer?.on("error", () => setError(true));
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
      viewer?.destroy();
    };
  }, [language, photo.url, show]);

  return (
    <div className="mt-2">
      <button
        type="button"
        className="button button-outline"
        onClick={() => {
          setError(false);
          setShow(!show);
        }}
        aria-expanded={show}
      >
        <GalleryIcon size={18} />
        {show
          ? t("Isara ang 360°", "Close 360°")
          : t("Buksan ang 360°", "Open 360°")}
      </button>
      {show && (
        <div
          className="panorama-view mt-2"
          hidden={error}
          aria-label={t("360° panorama viewer", "360° panorama viewer")}
        >
          <div className="panorama-canvas" ref={node} />
        </div>
      )}
      {show && error && (
        <p role="status" className="muted">
          {t(
            "Hindi mabuksan ang 360°. Makikita pa rin ang photo sa itaas.",
            "Could not open 360°. The photo is still visible above.",
          )}
        </p>
      )}
    </div>
  );
}
