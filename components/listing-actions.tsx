"use client";

import { useState } from "react";
import { SaveListing } from "./saved-listings";
import { useLanguage } from "./language";
import { OwnerForm, SaveButton } from "./owner-form";
import { reportListing } from "../app/report-listing";
import { demoStore, readDemoJson } from "../lib/demo-store";

const reportStore = demoStore("tuluyan-demo-reports");
export const reportReasons = {
  misleading: ["Maling detalye", "Misleading listing"],
  unsafe: ["Unsafe o scam", "Unsafe or scam"],
  unavailable: ["Hindi na available", "No longer available"],
  other: ["Ibang dahilan", "Other reason"],
} as const;

export function useDemoReports() {
  return readDemoJson<{ slug: string; reason: string; created_at: string }[]>(
    reportStore.useValue(),
    [],
  );
}

export function ListingActions({
  id,
  slug,
  name,
}: {
  id?: string;
  slug: string;
  name: string;
}) {
  const [feedback, setFeedback] = useState<"copied" | "messenger" | "error">();
  const { t } = useLanguage();
  function link() {
    return new URL(`/listings/${slug}/`, window.location.origin).href;
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setFeedback("copied");
    } catch {
      setFeedback("error");
    }
  }
  async function messenger() {
    const url = link();
    if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
      window.location.href = `fb-messenger://share/?link=${encodeURIComponent(url)}`;
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("messenger");
    } catch {
      setFeedback("error");
    }
  }
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <SaveListing slug={slug} />
        <button className="button button-outline" onClick={copy}>
          {t("Kopyahin ang link", "Copy link")}
        </button>
        <button
          className="button button-outline"
          onClick={() =>
            window.open(
              `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link())}`,
              "_blank",
              "noopener,noreferrer",
            )
          }
        >
          Facebook
        </button>
        <a
          className="button button-outline"
          href="https://www.messenger.com/"
          target="_blank"
          rel="noreferrer"
          onClick={(event) => {
            if (/Android|iPhone|iPad/i.test(navigator.userAgent))
              event.preventDefault();
            void messenger();
          }}
        >
          Messenger
        </a>
        <NativeShare name={name} link={link} copy={copy} />
      </div>
      {feedback && (
        <p className="muted" role="status">
          {feedback === "messenger"
            ? t(
                "Nakopya ang link. I-paste sa Messenger chat.",
                "Link copied. Paste it in a Messenger chat.",
              )
            : feedback === "copied"
              ? t("Nakopya ang link.", "Link copied.")
              : t(
                  "Hindi nakopya. Kopyahin ang URL sa address bar.",
                  "Could not copy. Copy the URL from the address bar.",
                )}
        </p>
      )}
      <details>
        <summary>{t("I-report ang listing", "Report listing")}</summary>
        <OwnerForm
          action={async (state, form) => {
            if (id) return reportListing(id, state, form);
            const reason = String(form.get("reason"));
            if (!Object.hasOwn(reportReasons, reason))
              return { error: "Pumili ng dahilan." };
            const rows = readDemoJson<ReturnType<typeof useDemoReports>>(
              reportStore.read(),
              [],
            );
            const row = { slug, reason, created_at: new Date().toISOString() };
            try {
              if (
                !rows.some(
                  (item) => item.slug === slug && item.reason === reason,
                )
              )
                reportStore.write(JSON.stringify([row, ...rows].slice(0, 100)));
              return { notice: "Na-send ang report." };
            } catch {
              return { error: "Hindi na-send ang report." };
            }
          }}
        >
          {(pending) => (
            <>
              <label>
                {t("Dahilan", "Reason")}
                <select required name="reason">
                  {Object.entries(reportReasons).map(([value, label]) => (
                    <option value={value} key={value}>
                      {t(label[0], label[1])}
                    </option>
                  ))}
                </select>
              </label>
              <SaveButton pending={pending}>
                {t("I-send ang report", "Send report")}
              </SaveButton>
            </>
          )}
        </OwnerForm>
      </details>
    </div>
  );
}

function NativeShare({
  name,
  link,
  copy,
}: {
  name: string;
  link: () => string;
  copy: () => Promise<void>;
}) {
  const { t } = useLanguage();
  return (
    <button
      className="button button-outline native-share"
      onClick={async () => {
        if (!navigator.share) {
          await copy();
          return;
        }
        try {
          await navigator.share({ title: name, url: link() });
        } catch {}
      }}
    >
      {t("I-share", "Share")}
    </button>
  );
}
