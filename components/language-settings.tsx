"use client";

import { useLanguage } from "./language";

export function LanguageSettings() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <label className="language-picker flex items-center gap-3 mt-4">
      {t("Wika", "Language")}
      <select
        value={language}
        onChange={(event) =>
          setLanguage(event.target.value === "en" ? "en" : "fil")
        }
      >
        <option value="fil" lang="fil">
          Filipino
        </option>
        <option value="en" lang="en">
          English
        </option>
      </select>
    </label>
  );
}
