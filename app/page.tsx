import { redirect } from "next/navigation"
import { i18nConfig } from "@/i18n/config"

/**
 * Root page that redirects to the default locale
 * When user visits localhost:3000, they are redirected to localhost:3000/en
 */
export default function RootPage() {
  // Redirect to default locale
  redirect(`/${i18nConfig.defaultLanguage}`)
}

