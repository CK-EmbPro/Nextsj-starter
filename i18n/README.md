# i18n Module

A comprehensive internationalization (i18n) solution for the Vistally Client application using i18next with static JSON translation files.

## Architecture

The i18n module follows a clean separation of concerns:

```
messages/              # Translation files (standalone "database")
├── en/
│   └── common.json    # English translations
├── fr/
│   └── common.json    # French translations
└── rw/
    └── common.json    # Kinyarwanda translations

i18n/                  # i18n configuration and logic
├── config/            # Configuration files
│   ├── index.ts       # Main config (languages, detection options)
│   └── i18next.config.ts  # i18next initialization
├── hooks/             # React hooks
│   └── use-translation.ts  # Main translation hook
├── components/        # React components
│   ├── I18nProvider.tsx    # i18n context provider
│   └── LanguageSwitcher.tsx  # Language selector component
├── types/             # TypeScript types
│   └── index.ts       # Type definitions
└── index.ts           # Main export file
```

## Supported Languages

- **English (en)** 🇬🇧
- **French (fr)** 🇫🇷
- **Kinyarwanda (rw)** 🇷🇼

## Usage

### Basic Translation in Components

```tsx
"use client"

import { useTranslation } from "@/i18n"

export function MyComponent() {
  const { t } = useTranslation()
  
  return (
    <div>
      <h1>{t("home.title")}</h1>
      <p>{t("home.subtitle")}</p>
    </div>
  )
}
```

### Language Switcher

```tsx
"use client"

import { LanguageSwitcher } from "@/i18n"

export function Header() {
  return (
    <header>
      <LanguageSwitcher />
    </header>
  )
}
```

### Programmatic Language Change

```tsx
"use client"

import { useTranslation } from "@/i18n"

export function MyComponent() {
  const { changeLanguage, currentLanguage } = useTranslation()
  
  return (
    <div>
      <p>Current: {currentLanguage}</p>
      <button onClick={() => changeLanguage("fr")}>Switch to French</button>
    </div>
  )
}
```

## Adding New Translations

1. **Add translation key to all language files** in `messages/`:
   - `messages/en/common.json`
   - `messages/fr/common.json`
   - `messages/rw/common.json`

2. **Use nested structure for organization**:
```json
{
  "section": {
    "subsection": {
      "key": "Translation"
    }
  }
}
```

3. **Access in code**: `t("section.subsection.key")`

## Adding New Languages

1. Create new folder in `messages/` (e.g., `messages/es/`)
2. Create `common.json` with translations
3. Add language to `i18n/config/index.ts`:
   - Add to `supportedLanguages` array
   - Add to `languageNames` object
   - Add to `languageFlags` object
4. Import JSON in `i18n/config/i18next.config.ts` and add to resources

## Features

- ✅ Static JSON translation files (no API calls)
- ✅ Automatic language detection (browser, localStorage, cookie)
- ✅ Language persistence (saved in localStorage/cookie)
- ✅ Type-safe translations
- ✅ Modular architecture
- ✅ Easy to extend

