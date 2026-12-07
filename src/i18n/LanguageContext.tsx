import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { frTranslations } from "./fr";

export type Lang = "en" | "de" | "fr";

type LanguageContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Return the English, German or French version of a string. */
  t: (en: string, de: string, fr?: string) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const STORAGE_KEY = "ds-lang";

const readInitial = (): Lang => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "de" || stored === "fr") return stored;
    const nav = typeof navigator !== "undefined" ? navigator.language?.toLowerCase() : "";
    if (nav && nav.startsWith("de")) return "de";
    if (nav && nav.startsWith("fr")) return "fr";
  } catch { /* noop */ }
  return "en";
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => readInitial());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch { /* noop */ }
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  const t = useCallback(
    (en: string, de: string, fr?: string) =>
      lang === "fr" ? (fr ?? frTranslations[en] ?? en) : lang === "de" ? de : en,
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLang = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
};
