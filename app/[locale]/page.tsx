"use client"

import { useTranslation, LanguageSwitcher } from "@/i18n"

export default function Home() {
  const { t, currentLanguage } = useTranslation()

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          {t("home.title")}
        </h1>
        <p className="text-center text-muted-foreground">
          {t("home.subtitle")}
        </p>
        <div className="mt-8 text-center text-sm text-gray-500">
          {t("currentLanguage")}: {currentLanguage.toUpperCase()}
        </div>
      </div>
    </main>
  )
}

