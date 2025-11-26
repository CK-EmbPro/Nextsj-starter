import { QueryProvider, ToastProvider, I18nProviderWrapper } from "@/components/providers"
import { SupportedLanguage } from "@/i18n/types"
import { i18nConfig } from "@/i18n/config"

interface LocaleLayoutProps {
  children: React.ReactNode
  params: { locale: SupportedLanguage }
}

export default function LocaleLayout({
  children,
  params: { locale },
}: LocaleLayoutProps) {
  // Validate locale and use default if invalid
  const validLocale = i18nConfig.supportedLanguages.includes(locale)
    ? locale
    : i18nConfig.defaultLanguage

  return (
    <I18nProviderWrapper locale={validLocale}>
      <QueryProvider>
        <ToastProvider />
        {children}
      </QueryProvider>
    </I18nProviderWrapper>
  )
}

// Generate static params for all supported locales
export function generateStaticParams() {
  return i18nConfig.supportedLanguages.map((locale) => ({
    locale,
  }))
}

