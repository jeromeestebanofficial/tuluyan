"use client";

import { useState } from "react";
import { reminderText, type RentTenant } from "../../../lib/rent";

export function Reminder({
  tenant,
  balance,
  due,
  demo,
}: {
  tenant: RentTenant;
  balance: number;
  due: string;
  demo: boolean;
}) {
  const [status, setStatus] = useState("");
  const draft = reminderText(tenant, balance, due);
  const phone =
    tenant.phone && /^\+[1-9]\d{7,14}$/.test(tenant.phone)
      ? tenant.phone
      : null;
  const messenger =
    tenant.messenger_handle &&
    /^[a-z\d.]{1,100}$/i.test(tenant.messenger_handle)
      ? tenant.messenger_handle
      : null;
  const body = encodeURIComponent(draft);

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus("Na-copy ang reminder. I-paste sa iyong message.");
    } catch {
      setStatus("I-select at i-copy ang reminder sa text box.");
    }
  }

  return (
    <details className="mt-2">
      <summary>Rent reminder</summary>
      <div className="owner-form">
        <label>
          Taglish draft
          <textarea readOnly rows={3} value={draft} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="button button-outline"
            onClick={() => void copy()}
          >
            Copy draft
          </button>
          {demo ? (
            <>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setStatus("Demo SMS draft.")}
              >
                SMS demo
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setStatus("Demo Messenger draft.")}
              >
                Messenger demo
              </button>
            </>
          ) : (
            <>
              {phone && (
                <a
                  className="button button-outline"
                  href={`sms:${phone}?body=${body}`}
                  onClick={(event) => {
                    if (
                      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                      (navigator.platform === "MacIntel" &&
                        navigator.maxTouchPoints > 1)
                    )
                      event.currentTarget.href = `sms:${phone}&body=${body}`;
                  }}
                >
                  Open SMS draft
                </a>
              )}
              {messenger && (
                <a
                  className="button button-outline"
                  href={`https://m.me/${messenger}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void copy()}
                >
                  Copy draft at buksan ang Messenger
                </a>
              )}
            </>
          )}
        </div>
        {!demo && !phone && !messenger && (
          <p className="muted text-sm">
            Magdagdag ng private contact sa tenant record para buksan ang SMS o
            Messenger.
          </p>
        )}
        {status && (
          <p className="muted text-sm" role="status">
            {status}
          </p>
        )}
      </div>
    </details>
  );
}
