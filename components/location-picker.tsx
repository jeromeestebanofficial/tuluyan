"use client";

import { useId, useState } from "react";
import {
  areaNames,
  areaOptions,
  locationLevels,
  type LocationCodes,
} from "../lib/locations";
import { useLanguage } from "./language";

const labels = ["Region", "Province", "City / municipality", "Barangay"];

export function LocationPicker({
  value,
  onChange,
  required,
  fields,
}: {
  value: LocationCodes;
  onChange: (value: LocationCodes) => void;
  required?: boolean;
  fields?: boolean;
}) {
  const id = useId();
  const { t } = useLanguage();
  const names = areaNames(value);

  return (
    <div className="location-fields">
      {locationLevels.map((level, index) => {
        const previous = locationLevels[index - 1];
        return (
          <LocationField
            key={`${level}-${previous ? value[previous] : ""}-${value[level]}`}
            label={t(labels[index])}
            id={`${id}-${level}`}
            initial={names[level]}
            options={areaOptions(level, value)}
            disabled={Boolean(previous && !value[previous])}
            required={required}
            change={(code) =>
              onChange(
                Object.fromEntries(
                  locationLevels.map((item, position) => [
                    item,
                    position < index
                      ? value[item]
                      : position === index
                        ? code
                        : "",
                  ]),
                ) as LocationCodes,
              )
            }
          />
        );
      })}
      {fields &&
        locationLevels.map((level) => (
          <input
            key={level}
            type="hidden"
            name={`${level}_code`}
            value={value[level]}
          />
        ))}
    </div>
  );
}

function LocationField({
  label,
  id,
  initial,
  options,
  disabled,
  required,
  change,
}: {
  label: string;
  id: string;
  initial: string;
  options: readonly (readonly [string, string, ...string[]])[];
  disabled: boolean;
  required?: boolean;
  change: (value: string) => void;
}) {
  const [text, setText] = useState(initial);
  const { t } = useLanguage();
  return (
    <div className="location-field">
      <label>
        {label}
        <input
          value={text}
          list={id}
          disabled={disabled}
          required={required}
          autoComplete="off"
          placeholder={t("Mag-type para maghanap", "Type to search")}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            const matches = options.filter(
              ([, name]) => name.toLowerCase() === next.toLowerCase(),
            );
            const selected =
              options.find(([code]) => code === next) ??
              (matches.length === 1 ? matches[0] : undefined);
            event.target.setCustomValidity(
              required && next && !selected
                ? t("Pumili sa listahan.", "Choose from the list.")
                : "",
            );
            if (selected || !next) change(selected?.[0] ?? "");
          }}
        />
      </label>
      <datalist id={id}>
        {options.map(([code, name]) => (
          <option
            key={code}
            value={
              options.some((item) => item[0] !== code && item[1] === name)
                ? code
                : name
            }
          >
            {name}
          </option>
        ))}
      </datalist>
    </div>
  );
}
