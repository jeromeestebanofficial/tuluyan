"use client";

import { createBrowserClient } from "@supabase/ssr";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { useLanguage } from "../../../components/language";
import { LocationPicker } from "../../../components/location-picker";
import { AreaMap } from "../../../components/listing-map";
import { publicDemoListings } from "../../../components/demo-listings";
import {
  areaNames,
  listingLocation,
  noLocation,
  validLocation,
} from "../../../lib/locations";
import { formatPrice, genderLabels } from "../../../lib/listings";
import { approximatePoint, type Point } from "../../../lib/map";
import {
  compressPhoto,
  photoDataUrl,
  photoHash,
} from "../../../lib/photo-processing";
import type {
  CompareListing,
  PostingDefaults,
} from "../../../lib/posting-types";
import {
  amenityPatterns,
  findDuplicate,
  inclusions,
  parsePost,
  priceHint,
  quickRules,
} from "../../../lib/smart-listing";
import type { Database } from "../../../src/lib/database.types";
import { PHOTO_BUCKET, supabaseConfig } from "../../../src/lib/supabase";
import { quickDemoPost, useDemoRentals } from "../demo-data";
import { beginQuickPost } from "./actions";

type PhotoDraft = {
  id: string;
  file: File;
  blob: Blob;
  url: string;
  panorama: boolean;
  hash: string;
  roomLabel: string;
  alt: string;
};

export function DemoQuickPost({ today }: { today: string }) {
  const { houses } = useDemoRentals(today);
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const last = [...houses].sort((a, b) =>
    b.created_at.localeCompare(a.created_at),
  )[0];
  const room = last?.rooms[0];
  if (!ready)
    return (
      <div className="shell inner-page">
        <div className="skeleton-item skeleton-block" aria-busy="true" />
      </div>
    );
  return (
    <QuickPost
      defaults={
        last
          ? {
              price: room?.beds[0]
                ? String(room.beds[0].monthly_rent_centavos / 100)
                : "",
              location: listingLocation(last),
              room: room?.label ?? "",
              rules: last.house_rules,
              amenities: last.amenities,
              inclusions: last.inclusions ?? [],
              gender: last.gender_policy,
              landmark: last.landmark,
              school: last.school,
            }
          : undefined
      }
      owned={houses.map((house) => ({
        name: house.name,
        city: house.city,
        cityCode: house.city_code ?? undefined,
        price: house.rooms[0]?.beds[0]
          ? house.rooms[0].beds[0].monthly_rent_centavos / 100
          : null,
        hashes: house.photos.flatMap((photo) => photo.content_hash ?? []),
      }))}
      published={publicDemoListings(houses).map(
        ({ name, city, price, location }) => ({
          name,
          city,
          price,
          cityCode: location?.city,
        }),
      )}
    />
  );
}

export function QuickPost({
  ownerId,
  defaults,
  owned,
  published,
}: {
  ownerId?: string;
  defaults?: PostingDefaults;
  owned: CompareListing[];
  published: CompareListing[];
}) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const [location, setLocation] = useState(defaults?.location ?? noLocation);
  const [point, setPoint] = useState<Point | null>(null);
  const [price, setPrice] = useState(defaults?.price ?? "");
  const [room, setRoom] = useState(defaults?.room ?? "");
  const [gender, setGender] = useState<PostingDefaults["gender"]>(
    defaults?.gender ?? "any_gender",
  );
  const [amenities, setAmenities] = useState(defaults?.amenities ?? []);
  const [included, setIncluded] = useState(defaults?.inclusions ?? []);
  const [rules, setRules] = useState(defaults?.rules ?? []);
  const [school, setSchool] = useState(defaults?.school ?? "");
  const [landmark, setLandmark] = useState(defaults?.landmark ?? "");
  const [title, setTitle] = useState<string>();
  const [description, setDescription] = useState<string>();
  const [capacity, setCapacity] = useState(1);
  const [available, setAvailable] = useState(1);
  const [paste, setPaste] = useState("");
  const [hints, setHints] = useState<ReturnType<typeof parsePost>>();
  const [photos, setPhotos] = useState<PhotoDraft[]>([]);
  const [processing, setProcessing] = useState(false);
  const [posting, setPosting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const stepContainer = useRef<HTMLDivElement>(null);
  const [success, setSuccess] = useState("");
  const [duplicateAccepted, setDuplicateAccepted] = useState("");
  const draft = useRef<string>(null);
  const busy = useRef(false);
  const uploaded = useRef(new Set<string>());
  const urls = useRef(new Set<string>());
  useEffect(() => {
    const current = urls.current;
    return () => {
      for (const url of current) URL.revokeObjectURL(url);
    };
  }, []);

  const names = areaNames(location);
  const headline =
    title ??
    (names.city
      ? `Bedspace · ${names.barangay ? names.barangay + ", " : ""}${names.city}`
      : "");
  const suggestedDescription = [
    names.city && t(`Bedspace sa ${names.city}.`, `Bedspace in ${names.city}.`),
    price && `${formatPrice(Number(price))} ${t("/ buwan")}.`,
    t(genderLabels[gender]) + ".",
    amenities.length > 0 && `${t("Amenities")} · ${amenities.join(", ")}.`,
    included.length > 0 &&
      `${t("Kasama sa rent", "Included in rent")} · ${included.join(", ")}.`,
  ]
    .filter(Boolean)
    .join(" ");
  const hint = priceHint(published, names.city, location.city);
  const duplicate = findDuplicate(owned, {
    name: headline,
    city: names.city,
    price: price ? Number(price) : null,
    hashes: photos.map((photo) => photo.hash),
  });
  const duplicateKey = duplicate
    ? JSON.stringify([
        duplicate.name,
        headline,
        price,
        photos.map((photo) => photo.hash),
      ])
    : "";

  function fill() {
    const result = parsePost(paste);
    setHints(result);
    if (result.title) setTitle(result.title);
    if (result.price !== undefined) setPrice(String(result.price));
    if (result.gender) setGender(result.gender);
    if (result.location.city) {
      setLocation(result.location);
      setPoint(null);
    }
    if (result.nearby) setLandmark(result.nearby);
    if (result.amenities.length) setAmenities(result.amenities);
    if (result.inclusions.length) setIncluded(result.inclusions);
  }

  async function addPhotos(files: FileList | null, panorama: boolean) {
    if (!files || busy.current) return;
    busy.current = true;
    setProcessing(true);
    setFeedback("");
    try {
      const pending = [...files].slice(0, Math.max(0, 8 - photos.length));
      const results = await Promise.allSettled(
        pending.map(async (file) => {
          const [blob, hash] = await Promise.all([
            compressPhoto(
              file,
              ownerId ? (panorama ? 3072 : 1600) : panorama ? 1500 : 640,
              panorama,
            ),
            photoHash(file),
          ]);
          const url = URL.createObjectURL(blob);
          urls.current.add(url);
          return {
            id: crypto.randomUUID(),
            file,
            blob,
            url,
            hash,
            panorama,
            roomLabel: "",
            alt: "",
          };
        }),
      );
      setPhotos((existing) => [
        ...existing,
        ...results.flatMap((result) =>
          result.status === "fulfilled" ? [result.value] : [],
        ),
      ]);
      if (results.some((result) => result.status === "rejected"))
        setFeedback(
          panorama
            ? "Kailangan ng 2:1 equirectangular photo para sa 360°."
            : "May photo na hindi mabuksan o ma-compress.",
        );
    } finally {
      busy.current = false;
      setProcessing(false);
    }
  }

  function movePhoto(from: number, to: number) {
    setPhotos((existing) => {
      const next = [...existing];
      const [photo] = next.splice(from, 1);
      next.splice(to, 0, photo);
      return next;
    });
  }

  function jump(next: number) {
    setStep(next);
    setFeedback("");
    requestAnimationFrame(() =>
      stepContainer.current?.scrollIntoView({ block: "start" }),
    );
  }

  function nextStep(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    const section = event.currentTarget.form?.querySelector(
      "[data-post-step]:not([hidden])",
    );
    if (step === 1 && !validLocation(location)) {
      setFeedback("Pumili ng buong lokasyon sa listahan.");
      return;
    }
    const invalid = Array.from(
      section?.querySelectorAll<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >("input, select, textarea") ?? [],
    ).find((input) => !input.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    jump(step + 1);
  }

  async function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || step !== 2) return;
    setFeedback("");
    if (!validLocation(location)) {
      setFeedback("Pumili ng buong lokasyon sa listahan.");
      return;
    }
    if (!headline.trim()) {
      setFeedback("Maglagay ng title.");
      return;
    }
    if (duplicateKey && duplicateKey !== duplicateAccepted) {
      setDuplicateAccepted(duplicateKey);
      return;
    }
    const form = new FormData(event.currentTarget);
    const slugPart = headline
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 75)
      .replace(/-$/, "");
    const id = (draft.current ??= crypto.randomUUID());
    form.set("slug", `${slugPart || "bedspace"}-${id.slice(0, 8)}`);
    form.set("name", headline);
    form.set("description", description ?? suggestedDescription);
    form.set("amenities", amenities.join("\n"));
    form.set("inclusions", included.join("\n"));
    form.set("house_rules", rules.join("\n"));
    const rent = Math.round(Number(price) * 100);
    const roomName = room.trim() || "Room A";
    busy.current = true;
    setPosting(true);
    try {
      if (!ownerId) {
        const gallery = await Promise.all(
          photos.map(async (photo, index) => ({
            id: photo.id,
            url: await photoDataUrl(photo.blob),
            alt: photo.alt || `${headline} · ${index + 1}`,
            hash: photo.hash,
            panorama: photo.panorama,
            roomLabel: photo.roomLabel,
          })),
        );
        const result = quickDemoPost(id, form, {
          rent,
          capacity,
          available,
          room: roomName,
          photos: gallery,
        });
        if (result.error || !result.slug) {
          setFeedback(result.error ?? "Hindi na-post ang listing.");
          return;
        }
        setSuccess(result.slug);
        return;
      }
      const config = supabaseConfig();
      if (!config) throw new Error("missing backend");
      const started = await beginQuickPost(id, form);
      if (started.error || !started.slug) {
        setFeedback(started.error ?? "Hindi ma-save ang draft.");
        return;
      }
      if (started.published) {
        setSuccess(started.slug);
        return;
      }
      const client = createBrowserClient<Database>(config.url, config.key);
      const storage = client.storage.from(PHOTO_BUCKET);
      const gallery: Database["public"]["Functions"]["publish_quick_listing"]["Args"]["gallery"] =
        [];
      for (const [index, photo] of photos.entries()) {
        const path = `${ownerId}/${id}/${photo.id}.jpg`;
        if (!uploaded.current.has(path)) {
          const result = await storage.upload(path, photo.blob, {
            contentType: "image/jpeg",
          });
          if (result.error) {
            const existing = await storage.exists(path);
            if (existing.error || !existing.data) throw result.error;
          }
          uploaded.current.add(path);
        }
        gallery.push({
          path,
          alt: photo.alt || `${headline} · ${index + 1}`,
          panorama: photo.panorama,
          room_label: photo.roomLabel,
          hash: photo.hash,
        });
      }
      const stale = [...uploaded.current].filter(
        (path) => !gallery.some((photo) => photo.path === path),
      );
      if (stale.length) {
        const result = await storage.remove(stale);
        if (result.error) throw result.error;
        for (const path of stale) uploaded.current.delete(path);
      }
      const { data, error } = await client.rpc("publish_quick_listing", {
        listing_id: id,
        rent_centavos: rent,
        bed_count: capacity,
        available_count: available,
        room_name: roomName,
        gallery,
      });
      if (error || !data) throw error ?? new Error("publish failed");
      setSuccess(data);
    } catch {
      setFeedback(
        "Hindi na-post ang listing. Naka-draft ang nasimulan. Subukang mag-post ulit.",
      );
    } finally {
      busy.current = false;
      setPosting(false);
    }
  }

  if (success)
    return (
      <div className="shell inner-page">
        <section className="panel section-panel post-success" role="status">
          <span aria-hidden="true" className="post-check">
            ✓
          </span>
          <h1>{t("Na-post na ang listing!", "Your listing is live!")}</h1>
          <div className="flex flex-wrap gap-2 mt-3">
            <Link
              className="button button-primary"
              href={`/listings/${success}/`}
            >
              {t("Tingnan ang listing")}
            </Link>
            <Link className="button button-outline" href="/owner/">
              {t("Dashboard")}
            </Link>
          </div>
        </section>
      </div>
    );

  return (
    <div className="shell inner-page post-page">
      <div ref={stepContainer}>
        <h1>{t("Mag-post ng bedspace", "Post a bedspace")}</h1>
        <ol
          className="post-steps"
          aria-label={t("Mga hakbang sa pag-post", "Posting steps")}
        >
          {[
            t("Photo o paste", "Photo or paste"),
            t("Mga detalye", "Details"),
            t("Review at post", "Review and post"),
          ].map((label, index) => (
            <li key={index} aria-current={index === step ? "step" : undefined}>
              <span aria-hidden="true" />
              {label}
            </li>
          ))}
        </ol>
      </div>
      {!ownerId && (
        <p className="demo-banner">
          {t(
            "Demo lang. Sample na listing at photos lang ang gamitin.",
            "Demo only. Use fictional listing details and photos.",
          )}
        </p>
      )}
      <form
        onSubmit={post}
        className="owner-form"
        aria-busy={posting || processing}
      >
        <fieldset disabled={posting}>
          <div hidden={step !== 0} data-post-step className="post-stage">
            <section className="panel section-panel">
              <h2>{t("Photos at virtual tour", "Photos and virtual tour")}</h2>
              <p className="muted">
                {t(
                  "Hanggang 8 photos. JPEG, PNG o WebP, hanggang 20 MB bago i-compress. Unang photo ang cover.",
                  "Up to 8 JPEG, PNG or WebP photos, each up to 20 MB before compression. The first photo is the cover.",
                )}
              </p>
              <div className="owner-fields">
                <label>
                  {t("Pumili ng photos", "Choose photos")}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    disabled={processing || photos.length >= 8}
                    onChange={(event) => {
                      void addPhotos(event.target.files, false);
                      event.target.value = "";
                    }}
                  />
                </label>
                <label>
                  {t("Magdagdag ng 360° (2:1)", "Add a 360° panorama (2:1)")}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    disabled={processing || photos.length >= 8}
                    onChange={(event) => {
                      void addPhotos(event.target.files, true);
                      event.target.value = "";
                    }}
                  />
                </label>
              </div>
              <div className="post-gallery">
                {photos.map((photo, index) => (
                  <div className="owner-subpanel" key={photo.id}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.url}
                      alt={photo.alt || t("Preview ng photo", "Photo preview")}
                    />
                    <p>
                      {index === 0
                        ? t("Cover photo", "Cover photo")
                        : `${index + 1}`}
                      {photo.panorama && " · 360°"}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        className="button button-outline"
                        disabled={index === 0 || processing}
                        onClick={() => movePhoto(index, 0)}
                      >
                        {t("Gawing cover", "Make cover")}
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        aria-label={t("Ilipat sa kaliwa", "Move earlier")}
                        disabled={index === 0 || processing}
                        onClick={() => movePhoto(index, index - 1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        aria-label={t("Ilipat sa kanan", "Move later")}
                        disabled={index === photos.length - 1 || processing}
                        onClick={() => movePhoto(index, index + 1)}
                      >
                        →
                      </button>
                      <button
                        type="button"
                        className="button button-outline"
                        disabled={processing}
                        onClick={() => {
                          URL.revokeObjectURL(photo.url);
                          urls.current.delete(photo.url);
                          setPhotos((existing) =>
                            existing.filter((item) => item.id !== photo.id),
                          );
                        }}
                      >
                        {t("Alisin", "Remove")}
                      </button>
                    </div>
                    <label>
                      {t("Floor o room label (optional)")}
                      <input
                        maxLength={100}
                        value={photo.roomLabel}
                        onChange={(event) =>
                          setPhotos((items) =>
                            items.map((item) =>
                              item.id === photo.id
                                ? { ...item, roomLabel: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                    <label>
                      {t("Description ng photo", "Photo description")}
                      <input
                        maxLength={160}
                        value={photo.alt}
                        onChange={(event) =>
                          setPhotos((items) =>
                            items.map((item) =>
                              item.id === photo.id
                                ? { ...item, alt: event.target.value }
                                : item,
                            ),
                          )
                        }
                      />
                    </label>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel section-panel">
              <h2>{t("Mag-paste mula sa Facebook", "Paste from Facebook")}</h2>
              <label>
                {t("Text ng Facebook post", "Facebook post text")}
                <textarea
                  rows={4}
                  maxLength={12000}
                  value={paste}
                  onChange={(event) => setPaste(event.target.value)}
                />
              </label>
              <button
                type="button"
                className="button button-outline"
                disabled={!paste.trim()}
                onClick={fill}
              >
                {t("I-fill ang details", "Fill in details")}
              </button>
              {hints && (
                <div className="muted mt-2" role="status">
                  <p>
                    {t(
                      "I-review ang mga field bago mag-post. Dito lang sa browser binasa ang text.",
                      "Review the fields before posting. The text was parsed in this browser.",
                    )}
                  </p>
                  {hints.locationText && (
                    <p className="break-words">{hints.locationText}</p>
                  )}
                  {!!hints.contacts.length && (
                    <p className="break-words">
                      {t("Private contact hints", "Private contact hints")} ·{" "}
                      {hints.contacts.join(" · ")}
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>
          <div hidden={step !== 1} data-post-step className="post-stage">
            <section className="panel section-panel">
              <h2>{t("Lokasyon at rent", "Location and rent")}</h2>
              <LocationPicker
                value={location}
                fields
                required
                onChange={(next) => {
                  setLocation(next);
                  setPoint(null);
                }}
              />
              <div className="owner-fields">
                <label>
                  {t("Malapit na school")}
                  <input
                    name="school"
                    value={school}
                    maxLength={120}
                    onChange={(event) => setSchool(event.target.value)}
                  />
                </label>
                <label>
                  {t("Nearby landmark")}
                  <input
                    name="landmark"
                    value={landmark}
                    maxLength={120}
                    onChange={(event) => setLandmark(event.target.value)}
                  />
                </label>
                <label>
                  {t("Monthly rent (₱)")}
                  <input
                    required
                    type="number"
                    min="0"
                    max="21474836.47"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                  />
                </label>
                <label>
                  {t("Pangalan ng room")}
                  <input
                    placeholder="Room A"
                    maxLength={100}
                    value={room}
                    onChange={(event) => setRoom(event.target.value)}
                  />
                </label>
              </div>
              <p className="muted">
                {hint
                  ? t(
                      `${formatPrice(hint.min)}–${formatPrice(hint.max)} mula sa ${hint.count} listing sa parehong city/municipality.`,
                      `${formatPrice(hint.min)}–${formatPrice(hint.max)} across ${hint.count} listings in the same city or municipality.`,
                    )
                  : t(
                      "Wala pang rent data sa napiling city/municipality.",
                      "No comparable rent data in the selected city or municipality yet.",
                    )}
              </p>
              <details className="mt-3">
                <summary>
                  {t(
                    "Maglagay ng approximate pin (optional)",
                    "Set an approximate pin (optional)",
                  )}
                </summary>
                <p className="muted">
                  {t(
                    "Piliin ang barangay o area sa mapa. Naka-round ang public pin sa grid na humigit-kumulang 2 km.",
                    "Choose the barangay or area. The public pin snaps to a grid about 2 km across.",
                  )}
                </p>
                <PinEditor point={point} setPoint={setPoint} />
              </details>
              <input type="hidden" name="area_lat" value={point?.lat ?? ""} />
              <input type="hidden" name="area_lng" value={point?.lng ?? ""} />
            </section>
            <section className="panel section-panel">
              <h2>{t("Beds at house rules", "Beds and house rules")}</h2>
              <label>
                {t("Bilang ng beds", "Total beds")}
                <input
                  required
                  type="number"
                  min="1"
                  max="50"
                  value={capacity}
                  onChange={(event) => {
                    const count = Number(event.target.value);
                    setCapacity(count);
                    setAvailable((value) => Math.min(value, count));
                  }}
                />
              </label>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <button
                  type="button"
                  className="button button-outline"
                  aria-label={t(
                    "Bawasan ang bakante",
                    "Decrease available beds",
                  )}
                  disabled={available <= 0}
                  onClick={() => setAvailable(available - 1)}
                >
                  −
                </button>
                <output>
                  {available} {t("bakante", "available")}
                </output>
                <button
                  type="button"
                  className="button button-outline"
                  aria-label={t(
                    "Dagdagan ang bakante",
                    "Increase available beds",
                  )}
                  disabled={available >= capacity}
                  onClick={() => setAvailable(available + 1)}
                >
                  +
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  onClick={() =>
                    setAvailable(available ? 0 : Math.max(1, capacity))
                  }
                >
                  {available
                    ? t("Markahang full", "Mark full")
                    : t("May bakante", "Set available")}
                </button>
              </div>
              <div
                className="flex flex-wrap gap-2 mt-3"
                role="group"
                aria-label={t("Gender")}
              >
                {Object.entries(genderLabels).map(([key, label]) => (
                  <button
                    type="button"
                    className="button button-outline"
                    key={key}
                    aria-pressed={key === gender}
                    onClick={() => setGender(key as typeof gender)}
                  >
                    {t(label)}
                  </button>
                ))}
              </div>
              <input type="hidden" name="gender_policy" value={gender} />
              <Chips
                title={t("Amenities")}
                values={amenities}
                options={Object.keys(amenityPatterns)}
                change={setAmenities}
              />
              <Chips
                title={t("Kasama sa rent", "Included in rent")}
                values={included}
                options={inclusions}
                change={setIncluded}
              />
              <Chips
                title={t("House rules")}
                values={rules}
                options={quickRules}
                change={setRules}
              />
            </section>
          </div>
          <div hidden={step !== 2} data-post-step className="post-stage">
            <section className="panel section-panel">
              <h2>{t("I-review ang post", "Review your post")}</h2>
              <p className="muted">
                {t(
                  "Itago ang eksaktong address, phone at ibang private details sa public text at photos.",
                  "Keep exact addresses, phone numbers and other private details out of public text and photos.",
                )}
              </p>
              <label>
                {t("Title", "Title")}
                <input
                  value={headline}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={120}
                />
              </label>
              <label>
                {t("Description")}
                <textarea
                  rows={4}
                  value={description ?? suggestedDescription}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={3000}
                />
              </label>
              {duplicate && (
                <p className="form-error mt-2">
                  {t(
                    `Mukhang kapareho ng “${duplicate.name}”.`,
                    `This looks similar to “${duplicate.name}”.`,
                  )}
                </p>
              )}
            </section>
          </div>
        </fieldset>
        {feedback && (
          <p className="form-error" role="alert">
            {t(feedback)}
          </p>
        )}
        <div className="post-actions">
          {step > 0 && (
            <button
              type="button"
              className="button button-outline"
              disabled={posting}
              onClick={() => jump(step - 1)}
            >
              {t("Bumalik", "Back")}
            </button>
          )}
          {step < 2 ? (
            <button
              key="next"
              type="button"
              className="button button-primary"
              disabled={processing}
              onClick={nextStep}
            >
              {t("Susunod", "Continue")}
            </button>
          ) : (
            <button
              key="publish"
              className="button button-primary"
              disabled={posting || processing}
              type="submit"
            >
              {posting
                ? t("Pino-post…", "Posting…")
                : duplicateAccepted && duplicateAccepted === duplicateKey
                  ? t("I-post pa rin", "Post anyway")
                  : t("I-post", "Post")}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function PinEditor({
  point,
  setPoint,
}: {
  point: Point | null;
  setPoint: (point: Point | null) => void;
}) {
  const [show, setShow] = useState(false);
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const { t } = useLanguage();
  const candidate =
    lat && lng ? approximatePoint(Number(lat), Number(lng)) : null;
  return (
    <div className="grid gap-2">
      {show ? (
        <AreaMap point={point} onPick={setPoint} />
      ) : (
        <button
          type="button"
          className="button button-outline"
          onClick={() => setShow(true)}
        >
          {t("I-load ang mapa", "Load map")}
        </button>
      )}
      <div className="owner-fields">
        <label>
          Latitude
          <input
            type="text"
            inputMode="decimal"
            value={lat}
            onChange={(event) => setLat(event.target.value)}
          />
        </label>
        <label>
          Longitude
          <input
            type="text"
            inputMode="decimal"
            value={lng}
            onChange={(event) => setLng(event.target.value)}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="button button-outline"
          disabled={!candidate}
          onClick={() => setPoint(candidate || null)}
        >
          {t("I-set ang area pin", "Set area pin")}
        </button>
        {point && (
          <button
            type="button"
            className="button button-outline"
            onClick={() => setPoint(null)}
          >
            {t("Alisin ang pin", "Remove pin")}
          </button>
        )}
      </div>
      {point && (
        <output>
          {point.lat.toFixed(2)}, {point.lng.toFixed(2)}
        </output>
      )}
    </div>
  );
}

function Chips({
  title,
  values,
  options,
  change,
}: {
  title: string;
  values: string[];
  options: readonly string[];
  change: (values: string[]) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="mt-3" role="group" aria-label={title}>
      <p>{title}</p>
      <div className="flex flex-wrap gap-1">
        {[...new Set([...options, ...values])].map((item) => (
          <button
            key={item}
            type="button"
            className="button button-outline"
            aria-pressed={values.includes(item)}
            onClick={() =>
              change(
                values.includes(item)
                  ? values.filter((value) => value !== item)
                  : [...values, item],
              )
            }
          >
            {t(item)}
          </button>
        ))}
      </div>
    </div>
  );
}
