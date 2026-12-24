import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "ar";
export type Theme = "light" | "dark";

const THEME_STORAGE_KEY = "cirvo-theme";
const LANG_STORAGE_KEY = "cirvo-language";

interface SettingsContextValue {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  language: Language;
  isRtl: boolean;
  toggleLanguage: () => void;
  setLanguage: (language: Language) => void;
  /** Pick between an English and Arabic string based on the active language. */
  t: (en: string, ar: string) => string;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "en";
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  return saved === "ar" ? "ar" : "en";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

function applyLanguage(language: Language) {
  const root = document.documentElement;
  root.lang = language;
  root.dir = language === "ar" ? "rtl" : "ltr";
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    applyTheme(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    applyLanguage(language);
    window.localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === "dark" ? "light" : "dark")),
    []
  );
  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);
  const toggleLanguage = useCallback(
    () => setLanguageState((prev) => (prev === "ar" ? "en" : "ar")),
    []
  );

  const value = useMemo<SettingsContextValue>(
    () => ({
      theme,
      isDark: theme === "dark",
      toggleTheme,
      setTheme,
      language,
      isRtl: language === "ar",
      toggleLanguage,
      setLanguage,
      t: (en, ar) => (language === "ar" ? ar : en),
    }),
    [theme, language, toggleTheme, setTheme, toggleLanguage, setLanguage]
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return ctx;
}

/**
 * Pick the active-language entry from a `{ en, ar }` constants bundle.
 * Re-renders the consuming component whenever the language changes.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useLocalized<T>(bundle: { en: T; ar: T }): T {
  const { language } = useSettings();
  return bundle[language];
}
