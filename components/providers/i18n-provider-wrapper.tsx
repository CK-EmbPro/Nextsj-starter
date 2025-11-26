/**
 * I18n Provider Wrapper
 * This wrapper ensures the I18nProvider is only loaded on the client side
 */

"use client"

import dynamic from "next/dynamic"

// Dynamically import I18nProvider to prevent server-side evaluation
const I18nProvider = dynamic(
  () =>
    import("@/i18n/components/I18nProvider").then((mod) => ({
      default: mod.I18nProvider,
    })),
  {
    ssr: false, // Disable server-side rendering for this component
  }
)

interface I18nProviderWrapperProps {
  children: React.ReactNode
  locale?: string
}

export function I18nProviderWrapper({ children, locale }: I18nProviderWrapperProps) {
  return <I18nProvider locale={locale}>{children}</I18nProvider>
}

