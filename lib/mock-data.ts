// Fictional demo fixtures used by the static pages.
export const schools = [
  "Nueva Ecija University of Science and Technology",
  "Wesleyan University–Philippines",
  "PHINMA Araullo University",
] as const;

export const genders = ["Women only", "Men only", "Any gender"] as const;

type Listing = {
  slug: string;
  name: string;
  barangay: string;
  landmark: string;
  school: (typeof schools)[number];
  gender: (typeof genders)[number];
  price: number;
  beds: number;
  confirmed: string;
  adminVisited: boolean;
  theme: "peach" | "sage" | "lavender";
  description: string;
  amenities: string[];
  rules: string[];
};

export const listings: Listing[] = [
  {
    slug: "sampaguita-house",
    name: "Sampaguita House",
    barangay: "Sumacab Este",
    landmark: "Near NEUST Sumacab Campus",
    school: schools[0],
    gender: "Women only",
    price: 2500,
    beds: 3,
    confirmed: "2026-12-10",
    adminVisited: true,
    theme: "peach",
    description: "A shared boarding house near the NEUST Sumacab campus, with a study desk in each room and a common kitchen.",
    amenities: ["Wi-Fi", "Study desk", "Shared kitchen", "Laundry area"],
    rules: ["Quiet hours start at 10 PM.", "Visitors stay in the common area.", "Keep shared spaces clean after use."],
  },
  {
    slug: "bahay-amihan",
    name: "Bahay Amihan",
    barangay: "Mabini Extension",
    landmark: "Near Wesleyan University",
    school: schools[1],
    gender: "Any gender",
    price: 3200,
    beds: 2,
    confirmed: "2026-12-08",
    adminVisited: true,
    theme: "sage",
    description: "Shared rooms with good ventilation and a common dining area near Wesleyan University.",
    amenities: ["Wi-Fi", "Common dining area", "Electric fan", "Water refill station"],
    rules: ["Quiet hours start at 9 PM.", "Ask the house manager before inviting guests.", "Label food kept in the common fridge."],
  },
  {
    slug: "silong-bedspace",
    name: "Silong Bedspace",
    barangay: "Bitas",
    landmark: "Near PHINMA Araullo University",
    school: schools[2],
    gender: "Men only",
    price: 2000,
    beds: 1,
    confirmed: "2026-12-06",
    adminVisited: false,
    theme: "lavender",
    description: "A budget bedspace near PHINMA Araullo University, with lockers and a shared wash area.",
    amenities: ["Individual locker", "Shared wash area", "Electric fan"],
    rules: ["No smoking indoors.", "Lock the gate after entering.", "Quiet hours start at 10 PM."],
  },
];

export const ownerHouse = listings[0];

export const demoMonth = "December 2026";

export const demoRooms = [
  { id: "A", capacity: 4, available: 1 },
  { id: "B", capacity: 4, available: 2 },
];

export const demoTenants = [
  { id: "demo-a1", name: "Demo tenant 01", room: "A", amount: 2500, paid: true },
  { id: "demo-a2", name: "Demo tenant 02", room: "A", amount: 2500, paid: true },
  { id: "demo-a3", name: "Demo tenant 03", room: "A", amount: 2500, paid: false },
  { id: "demo-b1", name: "Demo tenant 04", room: "B", amount: 2500, paid: true },
  { id: "demo-b2", name: "Demo tenant 05", room: "B", amount: 2500, paid: false },
];

const currency = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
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
