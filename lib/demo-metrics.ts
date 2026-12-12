"use client";

import { demoStore, readDemoJson } from "./demo-store";

export const channels = ["view", "messenger", "call", "sms"] as const;
type Channel = (typeof channels)[number];
const store = demoStore("tuluyan-demo-inquiries");
const empty = { view: 0, messenger: 0, call: 0, sms: 0 };

export function logDemoInquiry(channel: Channel) {
  const counts = readDemoJson(store.read(), empty);
  try {
    store.write(JSON.stringify({ ...counts, [channel]: counts[channel] + 1 }));
    return true;
  } catch {
    return false;
  }
}

export function useDemoInquiryCounts() {
  return readDemoJson(store.useValue(), empty);
}
