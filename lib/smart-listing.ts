import { locationHint } from "./locations.ts";

export const amenityPatterns = {
  "Wi-Fi": /\bwi[ -]?fi\b|\binternet\b/i,
  Aircon: /\bair[ -]?(?:con(?:ditioning)?|conditioner)\b|\bac\s+room\b/i,
  Kitchen: /\bkitchen\b|\bkusina\b|\bcan cook\b|\bcooking area\b/i,
  "Private CR": /\b(?:private|own|sariling)\s+(?:cr|bathroom|toilet)\b/i,
  "Laundry area": /\blaundry\b|\blabahan\b/i,
  Parking: /\bparking\b/i,
  Furnished: /\bfurnished\b/i,
  CCTV: /\bcctv\b/i,
};
export const inclusions = ["Tubig", "Kuryente", "Wi-Fi"] as const;
export const quickRules = [
  "No smoking",
  "No pets",
  "No visitors",
  "Curfew",
] as const;

export function parsePost(raw: string) {
  const text = raw.slice(0, 12000);
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const contactLine =
    /(?:\+?63[ -]?|0)9[\d ()-]{9,}|(?:m\.me|facebook\.com)\/|(?:\b(?:pm|dm|message|contact)\b.*\b(?:for|lang|po|details|me|ako)\b)|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i;
  const contacts = lines.filter((line) => contactLine.test(line));
  const locationLine = lines.find((line) =>
    /^(?:📍\s*|(?:location|loc|address|lugar)\s*[:\-])/i.test(line),
  );
  const nearby = lines.find((line) =>
    /^(?:[•-]\s*)?(?:near|malapit sa)\s*[:\-]?\s+/i.test(line),
  );
  const title =
    lines.find(
      (line) =>
        !contactLine.test(line) &&
        line !== locationLine &&
        line !== nearby &&
        /^[^\d₱]{4,120}$/.test(line) &&
        !/\b(?:only|lang|included)\b/i.test(line) &&
        /bedspace|boarding|room|dorm|apartment|transient|paupa/i.test(line),
    ) ?? "";
  const rentPattern =
    /(?:₱|php\s*|(?:rent|upa|rate|price)\s*[:=-]?\s*)(\d[\d,]*(?:\.\d{1,2})?)\s*(k\b)?|(\d[\d,]*(?:\.\d{1,2})?)\s*(k\b)?\s*(?:pesos?\b|(?:\/|per\s+)(?:month|mo\b|buwan)|monthly\b)/i;
  const rentLine = lines.find(
    (line) =>
      !/\b(?:deposit|advance|reservation|utility)\b/i.test(line) &&
      rentPattern.test(line),
  );
  const rent = rentLine?.match(rentPattern);
  const price = rent
    ? Number((rent[1] ?? rent[3]).replaceAll(",", "")) *
      (rent[2] || rent[4] ? 1000 : 1)
    : undefined;
  const women =
    /\b(?:female|ladies|women|girls?|babae)(?:\s+only|\s+lang|\s+bedspace(?:rs?)?|\s+tenants?)\b|\b(?:for|pang)\s+(?:female|ladies|women|girls?|babae)\b/i.test(
      text,
    );
  const men =
    /\b(?:male|men|boys?|lalaki)(?:\s+only|\s+lang|\s+bedspace(?:rs?)?|\s+tenants?)\b|\b(?:for|pang)\s+(?:male|men|boys?|lalaki)\b/i.test(
      text,
    );
  const gender: "women_only" | "men_only" | undefined =
    women === men ? undefined : women ? "women_only" : "men_only";
  const amenities = Object.entries(amenityPatterns)
    .filter(([, pattern]) =>
      lines.some(
        (line) =>
          pattern.test(line) && !/\b(?:no|walang|wala pong)\s+/i.test(line),
      ),
    )
    .map(([label]) => label);
  const inclusionLines = lines.filter((line) =>
    /\b(?:included|inclusions?|inclusive|kasama|libre|free)\b/i.test(line),
  );
  const matchInclusion = [
    /\b(?:water|tubig)\b/i,
    /\b(?:electricity|kuryente)\b/i,
    amenityPatterns["Wi-Fi"],
  ];
  return {
    title: title.trim(),
    price,
    gender,
    amenities,
    inclusions: inclusions.filter((_, index) =>
      inclusionLines.some((line) => matchInclusion[index].test(line)),
    ),
    location: locationHint(locationLine ?? text),
    locationText: locationLine ?? "",
    nearby:
      nearby && !contactLine.test(nearby) && !/\d/.test(nearby)
        ? nearby
            .replace(/^.*?(?:near|malapit sa)\s*[:\-]?\s+/i, "")
            .slice(0, 120)
        : "",
    contacts,
  };
}

type Comparable = {
  city: string;
  cityCode?: string;
  price: number | null;
  name: string;
  hashes?: string[];
};
const words = (value: string) =>
  new Set(value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);

export function findDuplicate(listings: Comparable[], candidate: Comparable) {
  const tokens = words(candidate.name);
  return listings.find((item) => {
    if (candidate.hashes?.some((hash) => item.hashes?.includes(hash)))
      return true;
    const previous = words(item.name);
    const common = [...tokens].filter((word) => previous.has(word)).length;
    const similarPrice =
      candidate.price !== null &&
      item.price !== null &&
      Math.abs(candidate.price - item.price) <=
        Math.max(candidate.price * 0.1, 100);
    return (
      similarPrice &&
      common > 0 &&
      common / new Set([...tokens, ...previous]).size >= 0.65
    );
  });
}

export function priceHint(
  listings: Comparable[],
  city: string,
  cityCode: string,
) {
  if (!city && !cityCode) return null;
  const prices = listings
    .filter((item) =>
      cityCode && item.cityCode
        ? item.cityCode === cityCode
        : item.city.toLowerCase() === city.toLowerCase(),
    )
    .flatMap((item) =>
      item.price !== null && Number.isFinite(item.price) ? [item.price] : [],
    );
  return prices.length
    ? {
        min: Math.min(...prices),
        max: Math.max(...prices),
        count: prices.length,
      }
    : null;
}
