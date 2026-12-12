import data from "./data/psgc.json" with { type: "json" };

type Area = readonly [code: string, name: string, ...extra: string[]];
type Child = readonly [code: string, name: string, parent: string];

export type LocationCodes = {
  region: string;
  province: string;
  city: string;
  barangay: string;
};

export const noLocation: LocationCodes = {
  region: "",
  province: "",
  city: "",
  barangay: "",
};
export const locationLevels = [
  "region",
  "province",
  "city",
  "barangay",
] as const;

const regions = data.regions as unknown as Area[];
const provinces = data.provinces as unknown as Child[];
const cities = data.cities as unknown as Child[];
const barangays = data.barangays as unknown as Record<string, Area[]>;

export function areaOptions(
  level: keyof LocationCodes,
  location: LocationCodes,
): Area[] {
  switch (level) {
    case "region":
      return regions;
    case "province":
      return provinces.filter((item) => item[2] === location.region);
    case "city":
      return cities.filter((item) => item[2] === location.province);
    case "barangay":
      return barangays[location.city] ?? [];
  }
}

export function areaNames(location: LocationCodes) {
  return Object.fromEntries(
    locationLevels.map((level) => [
      level,
      areaOptions(level, location).find(
        ([code]) => code === location[level],
      )?.[1] ?? "",
    ]),
  ) as LocationCodes;
}

export function validLocation(location: LocationCodes) {
  const names = areaNames(location);
  return locationLevels.every((level) => Boolean(names[level]));
}

export function normalizeArea(name: string) {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\b(?:brgy|barangay|city of|city)\b/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function locationFromNames(
  cityName: string,
  barangayName: string,
  provinceName = "",
): LocationCodes {
  const matching = cities.filter(
    (city) =>
      normalizeArea(city[1]) === normalizeArea(cityName) &&
      (!provinceName ||
        provinces.some(
          (province) =>
            province[0] === city[2] &&
            normalizeArea(province[1]) === normalizeArea(provinceName),
        )),
  );
  if (matching.length !== 1) return noLocation;
  const [city, , province] = matching[0];
  return {
    region: provinces.find(([code]) => code === province)?.[2] ?? "",
    province,
    city,
    barangay:
      (barangays[city] ?? []).find(
        (item) => normalizeArea(item[1]) === normalizeArea(barangayName),
      )?.[0] ?? "",
  };
}

export function locationHint(text: string) {
  const normalized = ` ${normalizeArea(text)} `;
  const city = cities
    .filter(
      (item) =>
        item[1].length >= 4 &&
        normalized.includes(` ${normalizeArea(item[1])} `),
    )
    .sort((a, b) => b[1].length - a[1].length)[0];
  if (!city) return noLocation;
  const province = provinces.find(([code]) => code === city[2]);
  const barangay = (barangays[city[0]] ?? [])
    .filter((item) => normalized.includes(` ${normalizeArea(item[1])} `))
    .sort((a, b) => b[1].length - a[1].length)[0];
  return locationFromNames(city[1], barangay?.[1] ?? "", province?.[1]);
}

export type LocationFields = {
  region_code: string | null;
  province_code: string | null;
  city_code: string | null;
  barangay_code: string | null;
};
export const blankLocationFields: LocationFields = {
  region_code: null,
  province_code: null,
  city_code: null,
  barangay_code: null,
};

export function listingLocation(
  house: Partial<LocationFields> & { city: string; barangay: string },
): LocationCodes {
  const inferred = locationFromNames(house.city, house.barangay);
  return {
    region: house.region_code ?? inferred.region,
    province: house.province_code ?? inferred.province,
    city: house.city_code ?? inferred.city,
    barangay: house.barangay_code ?? inferred.barangay,
  };
}
