export function readSlugs(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? [
          ...new Set(
            value.filter(
              (entry): entry is string =>
                typeof entry === "string" &&
                /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry),
            ),
          ),
        ].slice(0, 200)
      : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(slugs: string[], slug: string) {
  return slugs.includes(slug)
    ? slugs.filter((item) => item !== slug)
    : [slug, ...slugs].slice(0, 200);
}

export function toggleWaitlist(slugs: string[], slug: string) {
  return toggleFavorite(slugs, slug);
}

export function addRecent(slugs: string[], slug: string) {
  return [slug, ...slugs.filter((item) => item !== slug)].slice(0, 20);
}
