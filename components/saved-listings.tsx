"use client";

import { Heart } from "./solar-icons";
import { demoStore } from "../lib/demo-store";
import { addRecent, readSlugs, toggleFavorite } from "../lib/saved-listings";
import { useLanguage } from "./language";

const favorites = demoStore("tuluyan-favorites");
const recent = demoStore("tuluyan-recent");

export function useSavedListings() {
  return {
    saved: readSlugs(favorites.useValue()),
    recent: readSlugs(recent.useValue()),
  };
}

export function trackRecent(slug: string) {
  try {
    recent.write(JSON.stringify(addRecent(readSlugs(recent.read()), slug)));
  } catch {}
}

export function SaveListing({
  slug,
  compact = false,
}: {
  slug: string;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const selected = readSlugs(favorites.useValue()).includes(slug);
  return (
    <button
      type="button"
      className={`button button-outline save-listing${compact ? " favorite-float" : ""}`}
      aria-label={
        selected
          ? t("Alisin sa paborito", "Remove from favorites")
          : t("I-save sa paborito", "Save to favorites")
      }
      aria-pressed={selected}
      onClick={() => {
        try {
          favorites.write(
            JSON.stringify(toggleFavorite(readSlugs(favorites.read()), slug)),
          );
        } catch {}
      }}
    >
      <Heart size={18} aria-hidden="true" />
      {!compact && (selected ? t("Naka-save", "Saved") : t("I-save", "Save"))}
    </button>
  );
}
