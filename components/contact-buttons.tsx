"use client";

import { MessageCircle, MessageSquare, Phone } from "lucide-react";
import { useState } from "react";

const contacts = [
  { name: "Messenger", icon: MessageCircle },
  { name: "Call", icon: Phone },
  { name: "SMS", icon: MessageSquare },
];

export function ContactButtons() {
  const [selected, setSelected] = useState("");

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        {contacts.map(({ name, icon: Icon }) => (
          <a
            className={`button ${name === "Messenger" ? "button-primary" : "button-outline"}`}
            href="#contact"
            key={name}
            onClick={(event) => {
              event.preventDefault();
              setSelected(name);
            }}
          >
            <Icon size={17} aria-hidden="true" /> {name}
          </a>
        ))}
      </div>
      <p className="muted mt-3 text-sm" role="status">
        {selected ? `${selected} is a demo link. No connection was made.` : "Demo contact links"}
      </p>
    </>
  );
}
