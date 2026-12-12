"use client";

import { useEffect, useRef } from "react";
import { trackRecent } from "./saved-listings";
import { logDemoInquiry } from "../lib/demo-metrics";

export function ListingView({ id, slug }: { id?: string; slug: string }) {
  const tracked = useRef<string>(null);
  useEffect(() => {
    const key = id ?? slug;
    if (tracked.current === key) return;
    tracked.current = key;
    trackRecent(slug);
    if (!id) {
      logDemoInquiry("view");
      return;
    }
    void fetch("/api/inquiries/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, channel: "view" }),
      keepalive: true,
    }).catch(() => {});
  }, [id, slug]);
  return null;
}
