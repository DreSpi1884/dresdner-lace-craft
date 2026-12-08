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

export const getLangFromPath = (
  pathname = typeof window !== "undefined" ? window.location.pathname : "/"
): Lang | null => {
  const match = pathname.match(/^\/(en|de|fr)(?:\/|$)/i);
  return match ? (match[1].toLowerCase() as Lang) : null;
};

export const getLocaleBasePath = (pathname?: string): string | undefined => {
  const lang = getLangFromPath(pathname);
  return lang ? `/${lang}` : undefined;
};

export const localizePath = (path: string, lang: Lang): string => {
  const absolutePath = path.startsWith("/") ? path : `/${path}`;
  const withoutLocale = absolutePath.replace(/^\/(?:en|de|fr)(?=\/|$)/i, "") || "/";
  const normalizedPath = withoutLocale === "/" ? "" : withoutLocale.replace(/\/+$/, "");
  return `/${lang}${normalizedPath}`;
};

const readInitial = (): Lang => {
  const pathLang = getLangFromPath();
  if (pathLang) return pathLang;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "de" || stored === "fr") return stored;

    const nav = typeof navigator !== "undefined" ? navigator.language?.toLowerCase() : "";
    if (nav && nav.startsWith("de")) return "de";
    if (nav && nav.startsWith("fr")) return "fr";
  } catch {
    // Local storage may be unavailable in private browsing contexts.
  }

  return "en";
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => readInitial());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // The URL remains the authoritative language selection.
    }

    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((nextLang: Lang) => {
    if (typeof window === "undefined") {
      setLangState(nextLang);
      return;
    }

    const currentLang = getLangFromPath(window.location.pathname);
    if (currentLang === nextLang) {
      setLangState(nextLang);
      return;
    }

    const currentPath = window.location.pathname.replace(/^\/(?:en|de|fr)(?=\/|$)/i, "") || "/";
    const nextPath = localizePath(currentPath, nextLang);
    const nextUrl = `${nextPath}${window.location.search}${window.location.hash}`;

    try {
      localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // The locale URL itself preserves the selection.
    }

    window.location.assign(nextUrl);
  }, []);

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
