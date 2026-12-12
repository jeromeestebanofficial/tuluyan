"use client";

import { Copy } from "../../../components/language";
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
  const smsPhone = demo ? "+12025550101" : phone;
  const smsDraft = smsPhone
    ? `sms:${smsPhone}?body=${encodeURIComponent(draft)}`
    : null;
  const messengerUrl = demo
    ? "https://m.me/tuluyan.demo.example"
    : messenger
      ? `https://m.me/${messenger}`
      : null;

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
      <summary>
        <Copy text={"Rent reminder"} />
      </summary>
      <div className="owner-form">
        <label>
          <Copy text={"Taglish draft"} />
          <textarea readOnly rows={3} value={draft} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="button button-outline"
            onClick={() => void copy()}
          >
            <Copy text={"Copy draft"} />
          </button>
          {demo ? (
            <>
              <button
                type="button"
                className="button button-outline"
                onClick={() => setStatus(`Demo SMS draft · ${smsDraft}`)}
              >
                SMS demo
              </button>
              <button
                type="button"
                className="button button-outline"
                onClick={() =>
                  setStatus(`Demo Messenger link · ${messengerUrl}`)
                }
              >
                Messenger demo
              </button>
            </>
          ) : (
            <>
              {smsDraft && (
                <a
                  className="button button-outline"
                  href={smsDraft}
                  onClick={(event) => {
                    if (
                      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
                      (navigator.platform === "MacIntel" &&
                        navigator.maxTouchPoints > 1)
                    )
                      event.currentTarget.href = smsDraft.replace(
                        "?body=",
                        "&body=",
                      );
                  }}
                >
                  <Copy text={"Open SMS draft"} />
                </a>
              )}
              {messengerUrl && (
                <a
                  className="button button-outline"
                  href={messengerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void copy()}
                >
                  <Copy text={"Copy draft at buksan ang Messenger"} />
                </a>
              )}
            </>
          )}
        </div>
        {!demo && !phone && !messenger && (
          <p className="muted text-sm">
            <Copy
              text={
                "Magdagdag ng private contact sa tenant record para buksan ang SMS o Messenger."
              }
            />
          </p>
        )}
        {status && (
          <p className="muted break-all text-sm" role="status">
            {status}
          </p>
        )}
      </div>
    </details>
  );
}
