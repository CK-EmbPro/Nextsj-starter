/**
 * I18n Provider Component
 * Wraps the app with i18n context
 */

"use client"

import { useEffect, useState } from "react"
import { I18nextProvider } from "react-i18next"
import { initI18n } from "../config/i18next.config"
import { i18nConfig } from "../config"

let i18nInstance: ReturnType<typeof initI18n> | null = null

/**
 * Initialize i18n instance (singleton pattern)
 */
function getI18nInstance() {
  if (typeof window === "undefined") {
    // Return a mock instance for server-side rendering
    return null
  }

  if (!i18nInstance) {
    i18nInstance = initI18n()
  }
  return i18nInstance
}

interface I18nProviderProps {
  children: React.ReactNode
  locale?: string
}

/**
 * I18n Provider that initializes i18next and provides it to the app
 */
export function I18nProvider({ children, locale }: I18nProviderProps) {
  const [i18n, setI18n] = useState<ReturnType<typeof initI18n> | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [lastLocale, setLastLocale] = useState<string | undefined>(undefined)

  useEffect(() => {
    const instance = getI18nInstance()

    if (!instance) {
      return
    }

    // Wait for i18next to be ready
    if (instance.isInitialized) {
      setI18n(instance)
      setIsReady(true)
    } else {
      instance.on("initialized", () => {
        setI18n(instance)
        setIsReady(true)
      })
    }
  }, [])

  // Sync locale from URL with i18n language
  useEffect(() => {
    if (!i18n || !isReady || !locale) {
      return
    }

    // Only change language if locale actually changed and is valid
    if (
      locale !== lastLocale &&
      locale !== i18n.language &&
      i18nConfig.supportedLanguages.includes(locale as any)
    ) {
      setLastLocale(locale)
      i18n.changeLanguage(locale).catch((error) => {
        console.error("Failed to change language:", error)
      })
    }
  }, [locale, i18n, isReady, lastLocale])

  // Show loading state while i18n initializes
  if (!i18n || !isReady) {
    return <>{children}</> // Render children without i18n context during initialization
  }

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}

