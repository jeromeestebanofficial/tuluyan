"use client";

import { useDemoApplicant, useDemoRole } from "../app/owner/demo-auth";
import { owner, parse, store } from "../lib/demo-booking-store";

export function DemoNotificationCount() {
  const data = parse(store.useValue());
  const role = useDemoRole();
  const applicant = useDemoApplicant();
  const name = role === "owner" ? owner : applicant;
  const count = data.notices.filter(
    (item) => item.user === name && !item.read,
  ).length;
  return count ? <span className="notification-count">{count}</span> : null;
}
