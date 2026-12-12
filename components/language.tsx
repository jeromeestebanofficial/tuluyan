"use client";

import { createBrowserClient } from "@supabase/ssr";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  languageKey,
  languagePreference,
  type Language,
} from "../lib/language";
import { supabaseConfig } from "../src/lib/supabase";
import { translate } from "../lib/translations";

const LanguageContext = createContext({
  language: "fil" as Language,
  setLanguage: (_language: Language) => {
    void _language;
  },
  syncFailed: false,
});

export function LanguageProvider({
  initial,
  profile,
  children,
}: {
  initial: Language;
  profile?: Language;
  children: React.ReactNode;
}) {
  const [language, setCurrent] = useState(initial);
  const [syncFailed, setSyncFailed] = useState(false);
  const pending = useRef(Promise.resolve());

  const setLanguage = useCallback((next: Language) => {
    setCurrent(next);
    document.documentElement.lang = next;
    document.cookie = `${languageKey}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    try {
      localStorage.setItem(languageKey, next);
    } catch {}
    const config = supabaseConfig();
    if (!config) return;
    pending.current = pending.current
      .then(async () => {
        const client = createBrowserClient(config.url, config.key);
        const { data } = await client.auth.getSession();
        if (data.session) {
          const { error } = await client.auth.updateUser({
            data: { language: next },
          });
          setSyncFailed(Boolean(error));
        }
      })
      .catch(() => setSyncFailed(true));
  }, []);

  useEffect(() => {
    let stored: Language | undefined;
    try {
      stored = languagePreference(localStorage.getItem(languageKey));
    } catch {}
    const language = profile ?? stored ?? initial;
    let active = true;
    if (language !== initial)
      queueMicrotask(() => {
        if (active) setLanguage(language);
      });
    else {
      document.documentElement.lang = language;
      try {
        localStorage.setItem(languageKey, language);
      } catch {}
    }
    return () => {
      active = false;
    };
  }, [initial, profile, setLanguage]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, syncFailed }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  const { language } = context;
  return {
    ...context,
    t: (fil: string, en?: string) =>
      en === undefined
        ? translate(language, fil)
        : language === "fil"
          ? fil
          : en,
  };
}

export function Copy({ text, en }: { text: string; en?: string }) {
  return useLanguage().t(text, en);
}
