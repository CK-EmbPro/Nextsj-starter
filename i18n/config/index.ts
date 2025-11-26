/**
 * i18n Configuration
 */

import { I18nConfig, SupportedLanguage } from "../types"

export const i18nConfig: I18nConfig = {
  defaultLanguage: "en",
  fallbackLanguage: "en",
  supportedLanguages: ["en", "fr", "rw"],
  detectionOptions: {
    order: ["localStorage", "cookie", "navigator", "htmlTag"],
    caches: ["localStorage", "cookie"],
    lookupLocalStorage: "i18nextLng",
    lookupCookie: "i18next",
  },
}

export const languageNames: Record<SupportedLanguage, string> = {
  en: "English",
  fr: "Français",
  rw: "Kinyarwanda",
}

export const languageFlags: Record<SupportedLanguage, string> = {
  en: "🇬🇧",
  fr: "🇫🇷",
  rw: "🇷🇼",
}

