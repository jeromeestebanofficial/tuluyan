"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import type { Database } from "../../src/lib/database.types";
import { PHOTO_BUCKET, supabaseConfig } from "../../src/lib/supabase";

import { saveDemoPhoto } from "./demo-data";

const maxUpload = 2 * 1024 * 1024;

async function compress(file: File, maxEdge: number) {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas unavailable");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.8),
    );
  } finally {
    image.close();
  }
}

export function PhotoUpload({
  houseId,
  ownerId,
  demo = false,
}: {
  houseId: string;
  ownerId: string;
  demo?: boolean;
}) {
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
      const photo = await compress(file, demo ? 640 : 1200).catch(() => null);
      if (!photo || photo.size > maxUpload) {
        setFeedback({
          text: "Hindi ma-compress ang photo. Subukan ang mas maliit na JPEG, PNG, o WebP.",
          error: true,
        });
        return;
      }
      if (demo) {
        const url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(photo);
        });
        const result = saveDemoPhoto(houseId, url, alt, fields.has("is_published"));
        if (!result.error) form.reset();
        setFeedback({ text: result.error ?? "Na-upload na ang photo.", error: Boolean(result.error) });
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
        House photo
        <input
          name="photo"
          required
          type="file"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <label>
        Maikling description ng photo
        <input name="alt" required maxLength={160} />
      </label>
      <label className="owner-check">
        <input type="checkbox" name="is_published" defaultChecked /> Ipakita sa
        public listing
      </label>
      <button
        className="button button-primary"
        type="submit"
        disabled={pending}
      >
        {pending ? "Nag-a-upload…" : "I-upload"}
      </button>
      {feedback && (
        <p
          className={feedback.error ? "form-error" : "muted"}
          role={feedback.error ? "alert" : "status"}
        >
          {feedback.text}
        </p>
      )}
    </form>
  );
}
