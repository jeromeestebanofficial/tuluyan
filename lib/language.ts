export const languageKey = "tuluyan-language";
export type Language = "fil" | "en";

export function languagePreference(value: unknown): Language | undefined {
  return value === "en" || value === "fil" ? value : undefined;
}

export function resolveLanguage(
  profile?: unknown,
  browser?: unknown,
): Language {
  return languagePreference(profile) ?? languagePreference(browser) ?? "fil";
}
