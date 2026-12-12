"use client";

import type {
  Booking,
  BookingContact,
  BookingMessage,
} from "../src/lib/database.types";
import type { BookingEvent } from "./booking";
import type { DemoData } from "./demo-rentals";
import { demoStore, readDemoJson } from "./demo-store";
import { manilaDate } from "./rent";

export type DemoBooking = Booking & { holds: string[] };
type DemoNotification = {
  id: string;
  user: string;
  kind: BookingEvent;
  read?: boolean;
};
export type DemoBookingsData = {
  bookings: DemoBooking[];
  messages: BookingMessage[];
  contacts: BookingContact[];
  notices: DemoNotification[];
};
export const store = demoStore("tuluyan-demo-bookings");
const initial: DemoBookingsData = {
  bookings: [],
  messages: [],
  contacts: [],
  notices: [],
};
export const owner = "demo-owner-workspace";
export const parse = (raw: string | null) => readDemoJson(raw, initial);
export const current = () => parse(store.read());

export function useDemoReservedIds(home: DemoData, houseId?: string) {
  const data = parse(store.useValue());
  const today = manilaDate();
  const published = new Set(
    home.houses
      .filter(
        (house) =>
          house.is_published &&
          !house.admin_hidden &&
          (!houseId || house.id === houseId),
      )
      .map((house) => house.id),
  );
  return new Set(
    data.bookings
      .filter(
        (booking) =>
          booking.status === "approved" &&
          booking.ends_on > today &&
          booking.house_id &&
          published.has(booking.house_id),
      )
      .flatMap((booking) => booking.holds),
  );
}
