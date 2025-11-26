/**
 * Language Switcher Component
 * Allows users to change the application language
 * Shows only language codes (rw, en, fr) with a dropdown toggle
 */

"use client"

import { useTranslation } from "../hooks/use-translation"
import { SupportedLanguage } from "../types"
import { languageFlags, i18nConfig } from "../config"
import { useState, useRef, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"

interface LanguageSwitcherProps {
  className?: string
}

/**
 * Language Switcher Component
 */
export function LanguageSwitcher({ className = "" }: LanguageSwitcherProps) {
  const { changeLanguage, currentLanguage } = useTranslation()
  const router = useRouter()
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const languages: SupportedLanguage[] = ["rw", "en", "fr"]

  const handleLanguageChange = async (lang: SupportedLanguage) => {
    if (lang === currentLanguage) {
      setIsOpen(false)
      return
    }

    await changeLanguage(lang)
    setIsOpen(false)

    // Update the URL to reflect the new locale
    const pathSegments = pathname.split("/")
    if (
      pathSegments.length > 1 &&
      i18nConfig.supportedLanguages.includes(pathSegments[1] as SupportedLanguage)
    ) {
      // Replace the locale in the path
      pathSegments[1] = lang
      router.push(pathSegments.join("/"))
    } else {
      // If no locale in path, redirect to new locale
      router.push(`/${lang}`)
    }
  }

  // Close dropdown when clicking outside and prevent body scroll
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      // Prevent body scroll when dropdown is open
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.body.style.overflow = ""
    }
  }, [isOpen])

  return (
    <div className={`relative inline-block ${className}`} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 transition-colors shadow-sm uppercase font-medium text-sm"
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        <span className="text-lg">{languageFlags[currentLanguage] || "🌐"}</span>
        <span>{currentLanguage.toUpperCase()}</span>
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 right-0 z-[9999] bg-white border border-gray-200 rounded-md shadow-xl min-w-[120px] overflow-hidden">
          <div className="py-1">
            {languages.map((lang) => (
              <button
                key={lang}
                onClick={() => handleLanguageChange(lang)}
                className={`w-full text-left px-4 py-2 flex items-center gap-2 hover:bg-gray-50 transition-colors uppercase text-sm font-medium ${
                  currentLanguage === lang
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-gray-700"
                }`}
              >
                <span className="text-lg">{languageFlags[lang]}</span>
                <span>{lang.toUpperCase()}</span>
                {currentLanguage === lang && (
                  <span className="ml-auto text-blue-600">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
