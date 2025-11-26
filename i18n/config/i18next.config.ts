/**
 * i18next Configuration
 * Loads static JSON files from the messages folder
 */

import i18n from "i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import { initReactI18next } from "react-i18next"
import { i18nConfig } from "./index"

// Import translation files
// Using require for JSON imports to avoid TypeScript issues
const enCommon = require("../../messages/en/common.json")
const frCommon = require("../../messages/fr/common.json")
const rwCommon = require("../../messages/rw/common.json")

/**
 * Initialize i18next with static JSON resources
 */
export function initI18n() {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      // Detection options
      detection: i18nConfig.detectionOptions,

      // Default language
      lng: i18nConfig.defaultLanguage,
      fallbackLng: i18nConfig.fallbackLanguage,

      // Supported languages
      supportedLngs: i18nConfig.supportedLanguages,

      // Load static JSON resources
      resources: {
        en: {
          common: enCommon,
        },
        fr: {
          common: frCommon,
        },
        rw: {
          common: rwCommon,
        },
      },

      // Default namespace
      defaultNS: "common",
      ns: ["common"],

      // Interpolation options
      interpolation: {
        escapeValue: false, // React already escapes values
      },

      // React options
      react: {
        useSuspense: false, // Disable suspense for better compatibility
      },

      // Debug mode (disable in production)
      debug: process.env.NODE_ENV === "development",
    })

  return i18n
}

