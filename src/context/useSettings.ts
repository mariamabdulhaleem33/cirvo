import { useContext } from "react";
import { SettingsContext, type SettingsContextValue } from "./settingsContextCore";

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return ctx;
}

export function useLocalized<T>(bundle: { en: T; ar: T }): T {
  const { language } = useSettings();
  return bundle[language];
}
