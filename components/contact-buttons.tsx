"use client";

import { Copy, useLanguage } from "./language";
import { MessageCircle, MessageSquare, Phone } from "./solar-icons";
import { useState } from "react";
import { logDemoInquiry } from "../lib/demo-metrics";
import type { Listing } from "../lib/listings";

export function ContactButtons({
  id,
  messenger,
  phone,
}: Pick<Listing, "id" | "messenger" | "phone">) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<{ name: string; logged: boolean }>();
  const contacts = [
    {
      channel: "messenger" as const,
      name: "Messenger",
      icon: MessageCircle,
      href: messenger ? `https://m.me/${messenger}` : null,
    },
    {
      channel: "call" as const,
      name: "Call",
      icon: Phone,
      href: phone ? `tel:${phone}` : null,
    },
    {
      channel: "sms" as const,
      name: "SMS",
      icon: MessageSquare,
      href: phone ? `sms:${phone}` : null,
    },
  ];
  const visible = id ? contacts.filter((contact) => contact.href) : contacts;
  if (!visible.length)
    return (
      <p className="muted mt-2">
        <Copy text={"Wala pang contact details."} />
      </p>
    );

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        {visible.map(({ channel, name, icon: Icon, href }) => {
          const className = `button ${channel === "messenger" ? "button-primary" : "button-outline"}`;
          const content = (
            <>
              <Icon size={17} aria-hidden="true" /> {t(name)}
            </>
          );
          return id && href ? (
            <a
              className={className}
              href={href}
              key={channel}
              target={channel === "messenger" ? "_blank" : undefined}
              rel="noopener noreferrer"
              onClick={() => {
                void fetch("/api/inquiries/", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id, channel }),
                  keepalive: true,
                }).catch(() => {});
              }}
            >
              {content}
            </a>
          ) : (
            <button
              className={className}
              type="button"
              key={channel}
              onClick={() => {
                const logged = logDemoInquiry(channel);
                setStatus({ name, logged });
              }}
            >
              {content}
            </button>
          );
        })}
      </div>
      {!id && (
        <p className="muted mt-3 text-sm" role="status">
          {status
            ? status.logged
              ? t(
                  `Na-record ang ${t(status.name)} sa demo.`,
                  `Demo ${status.name} tap recorded.`,
                )
              : t(
                  "Hindi na-save ang tap sa browser.",
                  "Could not record the tap in this browser.",
                )
            : t(
                "Demo lang ang contact buttons.",
                "These contact buttons are a demo.",
              )}
        </p>
      )}
    </>
  );
}
