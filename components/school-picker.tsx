"use client";

import Image from "next/image";
import { useLanguage } from "./language";
import { ArrowRight } from "./solar-icons";
import type { Listing } from "../lib/listings";

function schoolName(school: string) {
  if (/Nueva Ecija University of Science and Technology/i.test(school))
    return "NEUST";
  if (/Wesleyan University/i.test(school)) return "Wesleyan University";
  if (/PHINMA Araullo University/i.test(school)) return "PHINMA Araullo";
  return school;
}

const campusPhotos = ["brick", "garden", "modern"];

export function SchoolPicker({
  listings,
  school,
  onChange,
}: {
  listings: Listing[];
  school: string;
  onChange: (school: string) => void;
}) {
  const { t } = useLanguage();
  const schools = [
    ...new Set(listings.map((item) => item.school).filter(Boolean)),
  ].slice(0, 3);
  if (!schools.length) return null;

  return (
    <section className="destinations" aria-labelledby="destination-title">
      <div className="section-head">
        <div>
          <h2 id="destination-title">
            {t("Maghanap ayon sa school", "Explore by school")}
          </h2>
          <p>
            {t(
              "Pumili ng school para makita ang mga bedspace sa paligid.",
              "Choose a school to see nearby bedspaces.",
            )}
          </p>
        </div>
      </div>
      <div className="destination-grid">
        {schools.map((name, index) => {
          const campus = listings.find((listing) => listing.school === name);
          return (
            <button
              type="button"
              key={name}
              className="destination-card"
              aria-pressed={school === name}
              onClick={() => onChange(school === name ? "" : name)}
            >
              <Image
                src={`/discover/campus-${campusPhotos[index]}.webp`}
                alt=""
                title={t("Larawang ilustrasyon", "Illustrative photo")}
                width={510}
                height={510}
              />
              <span className="destination-caption">
                <span>
                  <strong>{schoolName(name)}</strong>
                  <small>{campus?.city}</small>
                </span>
                <ArrowRight size={18} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>
      <p className="muted mt-2 text-xs">
        {t("Mga larawang ilustrasyon.", "Illustrative photos.")}
      </p>
    </section>
  );
}
