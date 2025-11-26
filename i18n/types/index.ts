/**
 * i18n Type Definitions
 */

export type SupportedLanguage = "en" | "fr" | "rw"

export interface I18nConfig {
  defaultLanguage: SupportedLanguage
  fallbackLanguage: SupportedLanguage
  supportedLanguages: SupportedLanguage[]
  detectionOptions: {
    order: string[]
    caches: string[]
    lookupLocalStorage: string
    lookupCookie: string
  }
}

