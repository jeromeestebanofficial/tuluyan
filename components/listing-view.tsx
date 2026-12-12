"use client";

import { useEffect, useRef } from "react";

export function ListingView({ id }: { id: string }) {
  const tracked = useRef<string>(null);
  useEffect(() => {
    if (tracked.current === id) return;
    tracked.current = id;
    void fetch("/api/inquiries/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, channel: "view" }),
      keepalive: true,
    }).catch(() => {});
  }, [id]);
  return null;
}
