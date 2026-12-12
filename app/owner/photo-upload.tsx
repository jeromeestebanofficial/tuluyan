"use client";

import { Copy } from "../../components/language";
import { createBrowserClient } from "@supabase/ssr";
import { useLanguage } from "../../components/language";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import type { Database } from "../../src/lib/database.types";
import { PHOTO_BUCKET, supabaseConfig } from "../../src/lib/supabase";

import {
  compressPhoto,
  photoDataUrl,
  photoHash,
} from "../../lib/photo-processing";
import { saveDemoPhoto } from "./demo-data";

export function PhotoUpload({
  houseId,
  ownerId,
  demo = false,
}: {
  houseId: string;
  ownerId: string;
  demo?: boolean;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const uploading = useRef(false);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (uploading.current) return;
    const config = supabaseConfig();
    if (!demo && !config) {
      setFeedback({ text: "Backend not configured.", error: true });
      return;
    }
    const form = event.currentTarget;
    const fields = new FormData(form);
    const file = fields.get("photo");
    const alt = String(fields.get("alt") ?? "").trim();
    const roomLabel = String(fields.get("room_label") ?? "")
      .trim()
      .slice(0, 100);
    const panorama = fields.has("panorama");
    if (
      !(file instanceof File) ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size ||
      file.size > 20 * 1024 * 1024 ||
      !alt ||
      alt.length > 160
    ) {
      setFeedback({
        text: "Pumili ng JPEG, PNG, o WebP hanggang 20 MB at ilarawan ang photo.",
        error: true,
      });
      return;
    }

    uploading.current = true;
    setPending(true);
    setFeedback(undefined);
    try {
      const [photo, hash] = await Promise.all([
        compressPhoto(
          file,
          panorama ? (demo ? 1600 : 3072) : demo ? 640 : 1600,
          panorama,
        ).catch(() => null),
        photoHash(file),
      ]);
      if (!photo) {
        setFeedback({
          text: panorama
            ? "Kailangan ng 2:1 equirectangular photo para sa 360°."
            : "Hindi ma-compress ang photo. Subukan ang mas maliit na JPEG, PNG, o WebP.",
          error: true,
        });
        return;
      }
      if (demo) {
        const url = await photoDataUrl(photo);
        const result = saveDemoPhoto(
          houseId,
          url,
          alt,
          fields.has("is_published"),
          panorama,
          roomLabel,
          hash,
        );
        if (!result.error) form.reset();
        setFeedback({
          text: result.error ?? "Na-upload na ang photo.",
          error: Boolean(result.error),
        });
        return;
      }
      if (!config) return;
      const client = createBrowserClient<Database>(config.url, config.key);
      const storage = client.storage.from(PHOTO_BUCKET);
      const path = `${ownerId}/${houseId}/${crypto.randomUUID()}.jpg`;
      const uploaded = await storage.upload(path, photo, {
        contentType: "image/jpeg",
      });
      if (uploaded.error) {
        setFeedback({
          text: "Hindi na-upload ang photo. Pakisuri ang house-photos bucket at Storage policies, o mag-log in ulit.",
          error: true,
        });
        return;
      }

      const { error } = await client.from("photos").insert({
        owner_id: ownerId,
        house_id: houseId,
        storage_path: path,
        alt_text: alt,
        is_panorama: panorama,
        room_label: roomLabel,
        content_hash: hash,
        is_published: fields.has("is_published"),
      });
      if (error) {
        // A failed response can arrive after the insert committed. Check before removing the file.
        const result = await client
          .from("photos")
          .select("id")
          .eq("owner_id", ownerId)
          .eq("storage_path", path)
          .maybeSingle();
        if (!result.data) {
          if (!result.error) await storage.remove([path]);
          setFeedback({
            text: "Hindi na-save ang photo record. I-refresh ang page bago subukang muli.",
            error: true,
          });
          return;
        }
      }
      form.reset();
      setFeedback({ text: "Na-upload na ang photo." });
      router.refresh();
    } catch {
      setFeedback({
        text: "Hindi nakumpleto ang upload. I-refresh ang page bago subukang muli.",
        error: true,
      });
    } finally {
      uploading.current = false;
      setPending(false);
    }
  }

  return (
    <form className="owner-form mt-3" onSubmit={upload} aria-busy={pending}>
      <label>
        <Copy text={"House photo"} />
        <input
          name="photo"
          required
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <label>
        <Copy text={"Maikling description ng photo"} />
        <input name="alt" required maxLength={160} />
      </label>
      <label>
        <Copy text={"Floor o room label (optional)"} />
        <input name="room_label" maxLength={100} />
      </label>
      <label className="owner-check">
        <input name="panorama" type="checkbox" />{" "}
        <Copy text={"360° panorama (2:1)"} />
      </label>
      <label className="owner-check">
        <input type="checkbox" name="is_published" defaultChecked />{" "}
        <Copy text={"Ipakita sa public listing"} />
      </label>
      <button
        className="button button-primary"
        type="submit"
        disabled={pending}
      >
        {pending ? <Copy text={"Nag-a-upload…"} /> : <Copy text={"I-upload"} />}
      </button>
      {feedback && (
        <p
          className={feedback.error ? "form-error" : "muted"}
          role={feedback.error ? "alert" : "status"}
        >
          {t(feedback.text)}
        </p>
      )}
    </form>
  );
}
