export const genderLabels = {
  women_only: "Women only",
  men_only: "Men only",
  any_gender: "Any gender",
} as const;

export type Listing = {
  id?: string;
  slug: string;
  name: string;
  city: string;
  barangay: string;
  location?: {
    region: string;
    province: string;
    city: string;
    barangay: string;
  };
  point?: { lat: number; lng: number };
  inclusions?: string[];
  hasPanorama?: boolean;
  landmark: string;
  school: string;
  gender: (typeof genderLabels)[keyof typeof genderLabels];
  price: number | null;
  rents: number[];
  beds: number;
  confirmed: string | null;
  adminVisited: boolean;
  theme: "peach" | "sage" | "lavender";
  description: string;
  amenities: string[];
  rules: string[];
  rooms?: {
    id?: string;
    label: string;
    beds: number;
    confirmed: string | null;
    bookableBeds?: { id: string; label: string; reserved: boolean }[];
  }[];
  photos?: {
    url: string;
    alt: string;
    panorama?: boolean;
    roomLabel?: string;
  }[];
  messenger?: string | null;
  phone?: string | null;
};

export const emptyFilters = {
  schoolArea: "",
  location: { region: "", province: "", city: "", barangay: "" },
  nearby: "",
  vacancy: "",
  keyword: "",
  min: "",
  max: "",
  gender: "",
  amenities: [] as string[],
  verified: false,
};

export function filterListings(
  listings: Listing[],
  filters: typeof emptyFilters,
) {
  const {
    schoolArea,
    min,
    max,
    gender,
    amenities,
    location,
    nearby,
    vacancy,
    keyword,
    verified,
  } = filters;
  const lower = (text: string) => text.toLocaleLowerCase("en-PH").trim();
  const areaLevels = ["region", "province", "city", "barangay"] as const;
  const terms = lower(keyword ?? "")
    .split(/\s+/)
    .filter(Boolean);
  const near = lower(nearby ?? "");
  return listings.filter(
    (listing) =>
      (!verified || listing.adminVisited) &&
      areaLevels.every(
        (level) =>
          !location?.[level] || listing.location?.[level] === location[level],
      ) &&
      (!near ||
        lower([listing.school, listing.landmark].join(" ")).includes(near)) &&
      (!vacancy ||
        (vacancy === "open" ? listing.beds > 0 : listing.beds === 0)) &&
      terms.every((term) =>
        lower(
          [
            listing.name,
            listing.description,
            listing.city,
            listing.barangay,
            listing.school,
            listing.landmark,
            ...listing.amenities,
            ...(listing.inclusions ?? []),
          ].join(" "),
        ).includes(term),
      ) &&
      (!schoolArea ||
        [listing.school, listing.barangay, listing.city].includes(
          schoolArea,
        )) &&
      ((!min && !max) ||
        listing.rents.some(
          (rent) =>
            (!min || rent >= Number(min)) && (!max || rent <= Number(max)),
        )) &&
      (!gender || listing.gender === gender) &&
      amenities.every((amenity) =>
        listing.amenities.some((item) => lower(item) === lower(amenity)),
      ),
  );
}

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const date = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeZone: "Asia/Manila",
});

export function formatPrice(amount: number) {
  return currency.format(amount);
}

export function formatDate(value: string) {
  return date.format(new Date(value));
}
