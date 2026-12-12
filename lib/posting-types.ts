import type { LocationCodes } from "./locations";
import type { Listing } from "./listings";

export type PostingDefaults = {
  price: string;
  location: LocationCodes;
  room: string;
  rules: string[];
  amenities: string[];
  inclusions: string[];
  school: string;
  landmark: string;
  gender: "any_gender" | "women_only" | "men_only";
};

export type CompareListing = Pick<Listing, "name" | "price" | "city"> & {
  cityCode?: string;
  hashes?: string[];
};

export type DemoPostPhoto = {
  id: string;
  url: string;
  alt: string;
  hash: string;
  panorama: boolean;
  roomLabel: string;
};
