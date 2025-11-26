"use client"

import { Toaster } from "sonner"

/**
 * Toast Provider
 * Provides toast notifications using sonner
 * Must be included in the root layout
 */
export function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      richColors
      closeButton
      expand={false}
      duration={4000}
    />
  )
}

