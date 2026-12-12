"use client";

import { Copy, useLanguage } from "../../components/language";
import Link from "next/link";
import { useState } from "react";
import { listingLocation, noLocation } from "../../lib/locations";
import { LocationPicker } from "../../components/location-picker";
import { genderLabels } from "../../lib/listings";
import {
  OwnerForm,
  SaveButton,
  type OwnerAction,
} from "../../components/owner-form";
import type { Database } from "../../src/lib/database.types";
import {
  createOwner,
  removeRecord,
  saveBed,
  saveHouse,
  saveRoom,
  setRoomVacancy,
} from "./actions";
import { VacancyControls } from "./vacancy-controls";

import {
  deleteDemoRecord,
  saveDemoBed,
  saveDemoHouse,
  saveDemoRoom,
  updateDemoVacancy,
} from "./demo-data";

type Tables = Database["public"]["Tables"];
type House = Tables["houses"]["Row"];
type Room = Tables["rooms"]["Row"];
type Bed = Tables["beds"]["Row"];
type Photo = Tables["photos"]["Row"];

export function OwnerSetup() {
  return (
    <section className="panel section-panel owner-auth">
      <h2>
        <Copy text={"I-set up ang owner profile"} />
      </h2>
      <OwnerForm action={createOwner} className="mt-3">
        {(pending) => (
          <>
            <label>
              <Copy text={"Display name"} />
              <input name="display_name" required maxLength={100} />
            </label>
            <SaveButton pending={pending}>
              <Copy text={"I-save ang profile"} />
            </SaveButton>
          </>
        )}
      </OwnerForm>
    </section>
  );
}

export function HouseForm({
  house,
  demo = false,
  admin = false,
  action,
}: {
  house?: House;
  demo?: boolean;
  admin?: boolean;
  action?: OwnerAction;
}) {
  const { t } = useLanguage();
  const [location, setLocation] = useState(
    house ? listingLocation(house) : noLocation,
  );
  return (
    <OwnerForm
      action={
        action ??
        (demo
          ? saveDemoHouse.bind(null, house?.id ?? null, admin)
          : saveHouse.bind(null, house?.id ?? null))
      }
      resetOnSuccess={demo && !house}
    >
      {(pending) => (
        <>
          <div className="owner-fields">
            <label>
              <Copy text={"Pangalan ng house"} />
              <input
                name="name"
                defaultValue={house?.name}
                required
                maxLength={120}
              />
            </label>
            <label>
              <Copy text={"Listing URL slug"} />
              <input
                name="slug"
                defaultValue={house?.slug}
                required
                maxLength={100}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder={t("halimbawa-bahay")}
              />
            </label>
            <LocationPicker
              value={location}
              onChange={setLocation}
              fields
              required={!house}
            />
            {house && (
              <>
                <input type="hidden" name="city" value={house.city} />
                <input type="hidden" name="barangay" value={house.barangay} />
                <input
                  type="hidden"
                  name="area_lat"
                  value={
                    location.city === listingLocation(house).city &&
                    location.barangay === listingLocation(house).barangay
                      ? (house.area_lat ?? "")
                      : ""
                  }
                />
                <input
                  type="hidden"
                  name="area_lng"
                  value={
                    location.city === listingLocation(house).city &&
                    location.barangay === listingLocation(house).barangay
                      ? (house.area_lng ?? "")
                      : ""
                  }
                />
              </>
            )}
            <label>
              <Copy text={"Nearby landmark"} />
              <input
                name="landmark"
                defaultValue={house?.landmark}
                maxLength={120}
              />
            </label>
            <label>
              <Copy text={"Malapit na school"} />
              <input
                name="school"
                defaultValue={house?.school}
                maxLength={120}
              />
            </label>
            <label>
              <Copy text="Gender" />
              <select
                name="gender_policy"
                defaultValue={house?.gender_policy ?? "any_gender"}
              >
                {Object.entries(genderLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {t(label)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            <Copy text={"Description"} />
            <textarea
              name="description"
              defaultValue={house?.description}
              rows={3}
              required
              maxLength={3000}
            />
          </label>
          <div className="owner-fields">
            <label>
              <Copy text={"Amenities (isa bawat linya)"} />
              <textarea
                name="amenities"
                defaultValue={house?.amenities.join("\n")}
                rows={3}
                maxLength={2000}
              />
            </label>
            <label>
              <Copy text={"House rules (isa bawat linya)"} />
              <textarea
                name="house_rules"
                defaultValue={house?.house_rules.join("\n")}
                rows={3}
                maxLength={2500}
              />
            </label>
          </div>
          <label>
            <Copy text={"Inclusions (isa bawat linya)"} />
            <textarea
              name="inclusions"
              defaultValue={house?.inclusions?.join("\n")}
              rows={2}
              maxLength={2000}
            />
          </label>
          <fieldset className="owner-contact-fields">
            <legend>
              <Copy text={"Public contact options"} />
            </legend>
            <div className="owner-fields">
              <label>
                <Copy text={"Messenger username (optional)"} />
                <input
                  name="messenger_handle"
                  defaultValue={house?.messenger_handle ?? ""}
                  maxLength={100}
                />
              </label>
              <label>
                <Copy text={"Phone (international format)"} />
                <input
                  name="public_phone"
                  type="tel"
                  autoComplete="off"
                  defaultValue={house?.public_phone ?? ""}
                  maxLength={28}
                />
              </label>
            </div>
            <label className="owner-check">
              <input
                name="share_phone"
                type="checkbox"
                defaultChecked={Boolean(house?.public_phone)}
              />{" "}
              <Copy
                text={
                  "Ipakita ang phone number sa public listing para sa Call at SMS"
                }
              />
            </label>
          </fieldset>
          {!admin && (
            <label className="owner-check">
              <input
                name="is_published"
                type="checkbox"
                defaultChecked={house?.is_published ?? false}
              />{" "}
              <Copy text={"I-publish ang house"} />
            </label>
          )}
          {house?.admin_hidden && !admin && (
            <p className="muted">
              <Copy text={"Naka-hide ng admin ang listing."} />
            </p>
          )}
          <SaveButton pending={pending}>
            {house ? (
              <Copy text={"I-save ang house"} />
            ) : (
              <Copy text={"Gumawa ng house"} />
            )}
          </SaveButton>
        </>
      )}
    </OwnerForm>
  );
}

function DeleteForm({
  action,
  label,
  warning,
}: {
  action: OwnerAction;
  label: string;
  warning: string;
}) {
  return (
    <OwnerForm action={action} confirm={warning}>
      {(pending) => (
        <button
          type="submit"
          className="button button-outline danger-button"
          disabled={pending}
        >
          {label}
        </button>
      )}
    </OwnerForm>
  );
}

export function HouseDelete({
  id,
  demo = false,
}: {
  id: string;
  demo?: boolean;
}) {
  return (
    <DeleteForm
      action={(demo ? deleteDemoRecord : removeRecord).bind(
        null,
        "houses",
        id,
        id,
        null,
      )}
      label="Burahin ang house"
      warning="Burahin ang house kasama ang rooms, beds, photos, at inquiry records?"
    />
  );
}

export function RoomForm({
  houseId,
  room,
  demo = false,
}: {
  houseId: string;
  room?: Room;
  demo?: boolean;
}) {
  return (
    <OwnerForm
      action={(demo ? saveDemoRoom : saveRoom).bind(
        null,
        houseId,
        room?.id ?? null,
      )}
      resetOnSuccess={!room}
    >
      {(pending) => (
        <>
          <label>
            <Copy text={"Pangalan ng room"} />
            <input
              name="label"
              defaultValue={room?.label}
              required
              maxLength={100}
            />
          </label>
          <label className="owner-check">
            <input
              type="checkbox"
              name="is_published"
              defaultChecked={room?.is_published ?? true}
            />{" "}
            <Copy text={"Ipakita sa public listing"} />
          </label>
          <SaveButton pending={pending}>
            {room ? (
              <Copy text={"I-save ang room"} />
            ) : (
              <Copy text={"Magdagdag ng room"} />
            )}
          </SaveButton>
        </>
      )}
    </OwnerForm>
  );
}

function BedForm({
  houseId,
  roomId,
  bed,
  occupied = false,
  demo = false,
}: {
  houseId: string;
  roomId: string;
  bed?: Bed;
  occupied?: boolean;
  demo?: boolean;
}) {
  return (
    <OwnerForm
      action={(demo ? saveDemoBed : saveBed).bind(
        null,
        houseId,
        roomId,
        bed?.id ?? null,
      )}
      resetOnSuccess={!bed}
    >
      {(pending) => (
        <>
          <div className="owner-fields">
            <label>
              <Copy text={"Pangalan ng bed"} />
              <input
                name="label"
                defaultValue={bed?.label}
                required
                maxLength={100}
              />
            </label>
            <label>
              Monthly rent (₱)
              <input
                name="rent"
                type="number"
                inputMode="decimal"
                min="0"
                max="21474836.47"
                step="0.01"
                defaultValue={bed ? bed.monthly_rent_centavos / 100 : undefined}
                required
              />
            </label>
          </div>
          <label className="owner-check">
            <input
              type="checkbox"
              name="is_available"
              key={String(bed?.is_available)}
              disabled={occupied}
              defaultChecked={bed?.is_available ?? true}
            />{" "}
            <Copy text={"Available ang bed"} />
          </label>
          <label className="owner-check">
            <input
              type="checkbox"
              name="is_published"
              defaultChecked={bed?.is_published ?? true}
            />{" "}
            <Copy text={"Ipakita sa public listing"} />
          </label>
          <SaveButton pending={pending}>
            {bed ? (
              <Copy text={"I-save ang bed"} />
            ) : (
              <Copy text={"Magdagdag ng bed"} />
            )}
          </SaveButton>
        </>
      )}
    </OwnerForm>
  );
}

export function RoomEditor({
  houseId,
  room,
  beds,
  occupied,
  now,
  demo = false,
}: {
  houseId: string;
  room: Room;
  beds: Bed[];
  occupied: string[];
  now: number;
  demo?: boolean;
}) {
  return (
    <article className="owner-subpanel">
      <h3 id={`room-${room.id}`}>{room.label}</h3>
      <VacancyControls
        room={{ ...room, beds }}
        occupied={occupied}
        now={now}
        action={
          demo
            ? updateDemoVacancy.bind(null, room.id)
            : setRoomVacancy.bind(null, houseId, room.id)
        }
      />
      <details>
        <summary>
          <Copy text={"Edit room"} />
        </summary>
        <RoomForm houseId={houseId} room={room} demo={demo} />
        <DeleteForm
          action={(demo ? deleteDemoRecord : removeRecord).bind(
            null,
            "rooms",
            houseId,
            room.id,
            null,
          )}
          label="Burahin ang room"
          warning="Burahin ang room at lahat ng beds nito?"
        />
      </details>
      <div className="grid gap-2">
        {beds.map((bed) => (
          <details className="owner-bed" key={bed.id}>
            <summary>
              {bed.label} ·{" "}
              {occupied.includes(bed.id) ? (
                <Copy text={"Occupied"} />
              ) : bed.is_available ? (
                <Copy text={"Available"} />
              ) : (
                <Copy text={"Unavailable"} />
              )}
              {!bed.is_published && " · Draft"}
            </summary>
            <BedForm
              houseId={houseId}
              roomId={room.id}
              bed={bed}
              demo={demo}
              occupied={occupied.includes(bed.id)}
            />
            <DeleteForm
              action={(demo ? deleteDemoRecord : removeRecord).bind(
                null,
                "beds",
                houseId,
                bed.id,
                room.id,
              )}
              label="Burahin ang bed"
              warning="Burahin ang bed na ito?"
            />
          </details>
        ))}
        <details className="owner-bed">
          <summary>
            <Copy text={"Magdagdag ng bed"} />
          </summary>
          <BedForm houseId={houseId} roomId={room.id} demo={demo} />
        </details>
      </div>
    </article>
  );
}

export function OwnerPhotoList({
  houseId,
  photos,
  signedUrls,
  demo = false,
}: {
  houseId: string;
  photos: Photo[];
  signedUrls: Record<string, string>;
  demo?: boolean;
}) {
  if (!photos.length)
    return (
      <p className="muted mt-2">
        <Copy text={"Wala pang photos."} />
      </p>
    );
  return (
    <ul className="owner-photo-list">
      {photos.map((photo) => {
        const url = photo.storage_path
          ? signedUrls[photo.storage_path]
          : photo.url;
        return (
          <li key={photo.id}>
            <p className="break-words">
              {url && /^https?:\/\//i.test(url) ? (
                <Link
                  href={url}
                  className="text-link"
                  target="_blank"
                  rel="noreferrer"
                >
                  {photo.alt_text}
                </Link>
              ) : (
                photo.alt_text
              )}{" "}
              ·{" "}
              {photo.is_published ? (
                <Copy text={"Public kapag published ang house"} />
              ) : (
                "Draft"
              )}
            </p>
            <DeleteForm
              action={(demo ? deleteDemoRecord : removeRecord).bind(
                null,
                "photos",
                houseId,
                photo.id,
                null,
              )}
              label="Burahin ang photo"
              warning="Burahin ang photo na ito?"
            />
          </li>
        );
      })}
    </ul>
  );
}
