import { createContext } from "react";

export type Language = "en" | "ar";

export type Theme = "light" | "dark";

export interface SettingsContextValue {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  language: Language;
  isRtl: boolean;
  toggleLanguage: () => void;
  setLanguage: (language: Language) => void;
  t: (en: string, ar: string) => string;
}

export const SettingsContext = createContext<SettingsContextValue | null>(null);
