"use client";

import { MessageCircle, MessageSquare, Phone } from "lucide-react";
import { useState } from "react";
import type { Listing } from "../lib/listings";

export function ContactButtons({
  id,
  messenger,
  phone,
}: Pick<Listing, "id" | "messenger" | "phone">) {
  const [selected, setSelected] = useState("");
  const contacts = [
    {
      channel: "messenger",
      name: "Messenger",
      icon: MessageCircle,
      href: messenger ? `https://m.me/${messenger}` : null,
    },
    {
      channel: "call",
      name: "Call",
      icon: Phone,
      href: phone ? `tel:${phone}` : null,
    },
    {
      channel: "sms",
      name: "SMS",
      icon: MessageSquare,
      href: phone ? `sms:${phone}` : null,
    },
  ];
  const visible = id ? contacts.filter((contact) => contact.href) : contacts;
  if (!visible.length)
    return <p className="muted mt-2">Wala pang contact details.</p>;

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        {visible.map(({ channel, name, icon: Icon, href }) => {
          const className = `button ${channel === "messenger" ? "button-primary" : "button-outline"}`;
          const content = (
            <>
              <Icon size={17} aria-hidden="true" /> {name}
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
              onClick={() => setSelected(name)}
            >
              {content}
            </button>
          );
        })}
      </div>
      {!id && (
        <p className="muted mt-3 text-sm" role="status">
          {selected
            ? `Demo lang ang ${selected}. Walang na-contact.`
            : "Demo contact buttons"}
        </p>
      )}
    </>
  );
}
