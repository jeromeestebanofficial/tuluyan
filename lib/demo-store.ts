"use client";

import { useSyncExternalStore } from "react";

export function demoStore(key: string, session = false) {
  const event = `${key}:change`;
  const storage = () => (session ? sessionStorage : localStorage);
  function snapshot() {
    try {
      return storage().getItem(key);
    } catch {
      return null;
    }
  }
  function subscribe(change: () => void) {
    window.addEventListener(event, change);
    window.addEventListener("storage", change);
    return () => {
      window.removeEventListener(event, change);
      window.removeEventListener("storage", change);
    };
  }
  return {
    read: snapshot,
    useValue: () => useSyncExternalStore(subscribe, snapshot, () => null),
    write(value: string | null) {
      if (value === null) storage().removeItem(key);
      else storage().setItem(key, value);
      window.dispatchEvent(new Event(event));
    },
  };
}

export function readDemoJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}
