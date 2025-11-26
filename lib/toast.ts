/**
 * Toast utility functions
 * Re-export toast from sonner for convenience
 * Provides a centralized place to configure toast behavior
 */

import { toast as sonnerToast } from "sonner"

// Extract methods we want to override
const { success: _, error: __, info: ___, warning: ____, ...otherToastMethods } = sonnerToast

/**
 * Show success toast
 */
export const toast = {
  success: (message: string, options?: Parameters<typeof sonnerToast.success>[1]) => {
    return sonnerToast.success(message, {
      position: "top-center",
      duration: 4000,
      ...options,
    })
  },

  error: (message: string, options?: Parameters<typeof sonnerToast.error>[1]) => {
    return sonnerToast.error(message, {
      position: "top-center",
      duration: 5000,
      ...options,
    })
  },

  info: (message: string, options?: Parameters<typeof sonnerToast.info>[1]) => {
    return sonnerToast.info(message, {
      position: "top-center",
      duration: 4000,
      ...options,
    })
  },

  warning: (message: string, options?: Parameters<typeof sonnerToast.warning>[1]) => {
    return sonnerToast.warning(message, {
      position: "top-center",
      duration: 4000,
      ...options,
    })
  },

  // Re-export all other toast methods (excluding the ones we override)
  ...otherToastMethods,
}

export default toast

