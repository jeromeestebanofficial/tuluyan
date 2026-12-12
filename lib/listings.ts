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
  rooms?: { label: string; beds: number; confirmed: string | null }[];
  photos?: { url: string; alt: string }[];
  messenger?: string | null;
  phone?: string | null;
};

export const emptyFilters = {
  schoolArea: "",
  min: "",
  max: "",
  gender: "",
  amenities: [] as string[],
};

export function filterListings(
  listings: Listing[],
  filters: typeof emptyFilters,
) {
  const { schoolArea, min, max, gender, amenities } = filters;
  return listings.filter(
    (listing) =>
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
      amenities.every((amenity) => listing.amenities.includes(amenity)),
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
