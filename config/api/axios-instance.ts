import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError, AxiosResponse } from "axios"
import cookieStorage from "@/lib/cookie-storage"
import { toast } from "sonner"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api"

/**
 * Public routes that don't require authentication
 * These routes will NOT send cookies/credentials
 */
const PUBLIC_ROUTES = [
  // Authentication routes (login, register, etc.)
  "/auth/login",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  
  // Public content routes
  "/public",
  "/products", // Public product listing
  "/categories",
  
  // Health check and status
  "/health",
  "/status",
] as const

/**
 * Check if a route is public (doesn't require authentication)
 * @param endpoint - The API endpoint to check
 * @returns true if the route is public, false if protected
 */
function isPublicRoute(endpoint: string): boolean {
  // Remove query parameters and trailing slashes for matching
  const normalizedEndpoint = endpoint.split("?")[0].replace(/\/$/, "")
  
  // Check if the endpoint matches any public route pattern
  return PUBLIC_ROUTES.some((route) => {
    // Exact match
    if (normalizedEndpoint === route) {
      return true
    }
    
    // Prefix match (e.g., "/products" matches "/products/123")
    if (normalizedEndpoint.startsWith(route + "/")) {
      return true
    }
    
    return false
  })
}

/**
 * API Error interface
 */
export interface ApiError {
  message: string
  status: number
  errors?: Record<string, string[]>
}

/**
 * Custom API Client Error class
 */
export class ApiClientError extends Error {
  status: number
  errors?: Record<string, string[]>

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.name = "ApiClientError"
    this.status = status
    this.errors = errors
  }
}

const commonHeaders = {
  "Content-Type": "application/json",
}

/**
 * Unauthorized axios instance for public routes
 * Does not include Authorization header
 */
export const unauthorizedAxiosInstance: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: commonHeaders,
})

/**
 * Authorized axios instance for protected routes
 * Includes Authorization header with access token
 */
export const authorizedAxiosInstance: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: commonHeaders,
})

/**
 * Request interceptor for authorized instance
 * Adds Authorization header with access token from cookies
 */
authorizedAxiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = cookieStorage.getItem("accessToken")

    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`
    }

    return config
  },
  (error: AxiosError) => {
    return Promise.reject(error)
  }
)

/**
 * Response interceptor for authorized instance
 * Handles token expiration and refresh
 */
authorizedAxiosInstance.interceptors.response.use(
  (response) => {
    return response
  },
  async function (error: AxiosError<any>) {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean
    }

    // Handle JWT expiration
    if (
      error.response?.data?.message?.startsWith("JWT") ||
      error.response?.status === 401
    ) {
      if (!originalRequest._retry) {
        originalRequest._retry = true

        try {
          // Attempt to refresh token
          const refreshToken = cookieStorage.getItem("refreshToken")

          if (refreshToken) {
            const response = await authorizedAxiosInstance.post(
              "/auth/refresh-token",
              { refreshToken }
            )

            if (response.data.success) {
              cookieStorage.setItem(
                "accessToken",
                response.data.payload.accessToken
              )

              // Retry original request with new token
              if (originalRequest.headers) {
                originalRequest.headers["Authorization"] = `Bearer ${response.data.payload.accessToken}`
              }

              return authorizedAxiosInstance(originalRequest)
            }
          }
        } catch (refreshError) {
          // Refresh failed, redirect to login
          cookieStorage.removeItem("accessToken")
          cookieStorage.removeItem("refreshToken")

          if (process.env.NODE_ENV === "production") {
            window.location.href = "/login"
          } else {
            window.location.href = "http://localhost:3000/login"
          }

          toast.error("Your session has expired, please login again", {
            position: "top-center",
          })

          return Promise.reject(refreshError)
        }
      }

      // Show error toast for JWT errors
      if (error.response?.data?.message?.startsWith("JWT")) {
        toast.error("Your session has expired, please login again", {
          position: "top-center",
        })
      }
    }

    // Handle other errors
    if (error.response?.data?.error) {
      toast.error(error.response.data.error, {
        position: "top-center",
      })
    }

    return Promise.reject(error)
  }
)

/**
 * Generate refresh token function
 * Can be used manually if needed
 */
export const generateRefreshToken = async () => {
  try {
    const refreshToken = cookieStorage.getItem("refreshToken")

    if (!refreshToken) {
      throw new Error("No refresh token available")
    }

    const response = await authorizedAxiosInstance.post(`/auth/refresh-token`, {
      refreshToken,
    })

    if (response.data.success) {
      cookieStorage.setItem("accessToken", response.data.payload.accessToken)
    }

    return response.data
  } catch (error: any) {
    if (
      error.response?.status === 500 &&
      error.response?.data?.error === "Invalid Refresh token." &&
      process.env.NODE_ENV === "production"
    ) {
      cookieStorage.removeItem("accessToken")
      cookieStorage.removeItem("refreshToken")
      window.location.href = "/login"
    } else if (error.response?.data?.error) {
      toast.error(error.response.data.error, {
        position: "top-center",
      })
    }

    throw error
  }
}

/**
 * Get the appropriate axios instance based on route
 * @param endpoint - API endpoint
 * @returns axios instance (authorized or unauthorized)
 */
export function getAxiosInstance(endpoint: string): AxiosInstance {
  return isPublicRoute(endpoint)
    ? unauthorizedAxiosInstance
    : authorizedAxiosInstance
}

// Export instances
export const unauthorizedAPI = unauthorizedAxiosInstance
export const authorizedAPI = authorizedAxiosInstance

/**
 * Helper function to extract data from axios response
 * Also handles errors and converts them to ApiClientError
 */
export async function apiRequest<T>(
  instance: AxiosInstance,
  config: InternalAxiosRequestConfig
): Promise<T> {
  try {
    const response: AxiosResponse<T> = await instance.request<T>(config)
    return response.data
  } catch (error: any) {
    if (error.response) {
      const errorData = error.response.data || {}
      throw new ApiClientError(
        errorData.message || error.message || "An error occurred",
        error.response.status,
        errorData.errors
      )
    }

    throw new ApiClientError(
      error.message || "Network error occurred",
      0
    )
  }
}

