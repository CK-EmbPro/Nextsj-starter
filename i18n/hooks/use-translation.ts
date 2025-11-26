/**
 * Custom hook for translations
 */

import { useTranslation as useI18nextTranslation } from "react-i18next"
import { useCallback, useMemo } from "react"
import { SupportedLanguage } from "../types"

/**
 * Enhanced translation hook
 */
export function useTranslation() {
  const { i18n, t } = useI18nextTranslation()

  /**
   * Change language
   */
  const changeLanguage = useCallback(
    async (language: SupportedLanguage) => {
      await i18n.changeLanguage(language)
    },
    [i18n]
  )

  /**
   * Get current language
   */
  const currentLanguage = useMemo(
    () => (i18n.language || "en") as SupportedLanguage,
    [i18n.language]
  )

  /**
   * Check if language is ready
   */
  const isReady = i18n.isInitialized

  return {
    t,
    changeLanguage,
    currentLanguage,
    isReady,
    i18n,
  }
}

