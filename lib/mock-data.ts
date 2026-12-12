import type { Listing } from "./listings";

// Fictional demo fixtures used when the backend is unconfigured.
export const schools = [
  "Nueva Ecija University of Science and Technology",
  "Wesleyan University–Philippines",
  "PHINMA Araullo University",
] as const;

export const listings: Listing[] = [
  {
    slug: "sampaguita-house",
    name: "Sampaguita House",
    city: "Cabanatuan",
    barangay: "Sumacab Este",
    landmark: "Near NEUST Sumacab Campus",
    school: schools[0],
    gender: "Women only",
    price: 2500,
    rents: [2500],
    beds: 3,
    confirmed: "2026-12-10",
    adminVisited: false,
    theme: "peach",
    description:
      "A shared boarding house near the NEUST Sumacab campus, with a study desk in each room and a common kitchen.",
    amenities: ["Wi-Fi", "Study desk", "Shared kitchen", "Laundry area"],
    rules: [
      "Quiet hours start at 10 PM.",
      "Visitors stay in the common area.",
      "Keep shared spaces clean after use.",
    ],
  },
  {
    slug: "bahay-amihan",
    name: "Bahay Amihan",
    city: "Cabanatuan",
    barangay: "Mabini Extension",
    landmark: "Near Wesleyan University",
    school: schools[1],
    gender: "Any gender",
    price: 3200,
    rents: [3200],
    beds: 2,
    confirmed: "2026-12-08",
    adminVisited: false,
    theme: "sage",
    description:
      "Shared rooms with good ventilation and a common dining area near Wesleyan University.",
    amenities: [
      "Wi-Fi",
      "Common dining area",
      "Electric fan",
      "Water refill station",
    ],
    rules: [
      "Quiet hours start at 9 PM.",
      "Ask the house manager before inviting guests.",
      "Label food kept in the common fridge.",
    ],
  },
  {
    slug: "silong-bedspace",
    name: "Silong Bedspace",
    city: "Cabanatuan",
    barangay: "Bitas",
    landmark: "Near PHINMA Araullo University",
    school: schools[2],
    gender: "Men only",
    price: 2000,
    rents: [2000],
    beds: 1,
    confirmed: "2026-09-06",
    adminVisited: false,
    theme: "lavender",
    description:
      "A budget bedspace near PHINMA Araullo University, with lockers and a shared wash area.",
    amenities: ["Individual locker", "Shared wash area", "Electric fan"],
    rules: [
      "No smoking indoors.",
      "Lock the gate after entering.",
      "Quiet hours start at 10 PM.",
    ],
  },
];
