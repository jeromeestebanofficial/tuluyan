"use client";

import { animate } from "motion";
import { useEffect, useRef } from "react";
import { useLanguage } from "./language";
import { ArrowRight, School } from "./solar-icons";
import type { Listing } from "../lib/listings";

function schoolName(school: string) {
  if (/Nueva Ecija University of Science and Technology/i.test(school))
    return "NEUST";
  if (/Wesleyan University/i.test(school)) return "Wesleyan";
  if (/PHINMA Araullo University/i.test(school)) return "PHINMA Araullo";
  return school;
}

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
  const field = useRef<HTMLDivElement>(null);
  const schools = [
    ...new Set(listings.map((item) => item.school.trim()).filter(Boolean)),
  ];
  const selected = schools.indexOf(school);

  useEffect(() => {
    if (!field.current) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const x = selected < 0 ? 0 : [-22, 12, 33, -8][selected % 4];
    const y = selected < 0 ? 0 : [9, -5, 12][selected % 3];
    const animation = animate(
      field.current,
      { transform: `translate3d(${x}%, ${y}%, 0)` },
      {
        ...(reduce
          ? { duration: 0 }
          : { type: "spring", stiffness: 160, damping: 23, mass: 0.9 }),
      },
    );
    return () => {
      animation.stop();
    };
  }, [selected]);

  return (
    <section className="school-hero" aria-labelledby="home-title">
      <div className="school-ground" ref={field} aria-hidden="true" />
      <h1 id="home-title">
        {t("Bedspace malapit sa school", "Bedspaces near your school")}
      </h1>
      {!schools.length && (
        <p>
          {t(
            "Maghanap gamit ang city, barangay, o landmark.",
            "Search by city, barangay, or landmark.",
          )}
        </p>
      )}
      {!!schools.length && (
        <div
          className="school-options"
          role="group"
          aria-label={t("Pumili ng school", "Choose a school")}
        >
          {schools.map((name) => {
            const campus = listings.find(
              (listing) => listing.school.trim() === name,
            );
            return (
              <button
                type="button"
                className="school-option"
                key={name}
                aria-pressed={school === name}
                onClick={() => onChange(school === name ? "" : name)}
              >
                <span className="school-icon">
                  <School size={24} />
                </span>
                <span>
                  <strong>{schoolName(name)}</strong>
                  <small>{campus?.city}</small>
                </span>
                <ArrowRight size={18} className="school-arrow" />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
