import { authorizedAPI, unauthorizedAPI } from "@/config/api/axios-instance"
import cookieStorage from "@/lib/cookie-storage"
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  RegisterResponse,
  User,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  RefreshTokenResponse,
} from "@/types/auth"

/**
 * Authentication Service
 * Handles all authentication-related API calls
 */

/**
 * Login user
 */
export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const response = await unauthorizedAPI.post<LoginResponse>("/auth/login", credentials)
  
  if (response.data.success && response.data.payload) {
    // Store tokens in cookies
    cookieStorage.setItem("accessToken", response.data.payload.accessToken)
    cookieStorage.setItem("refreshToken", response.data.payload.refreshToken)
  }
  
  return response.data
}

/**
 * Register user
 */
export const register = async (data: RegisterRequest): Promise<RegisterResponse> => {
  const response = await unauthorizedAPI.post<RegisterResponse>("/auth/register", data)
  
  if (response.data.success && response.data.payload) {
    // Store tokens in cookies
    cookieStorage.setItem("accessToken", response.data.payload.accessToken)
    cookieStorage.setItem("refreshToken", response.data.payload.refreshToken)
  }
  
  return response.data
}

/**
 * Logout user
 */
export const logout = async (): Promise<void> => {
  try {
    await authorizedAPI.post("/auth/logout")
  } catch (error) {
    // Continue with logout even if API call fails
    console.error("Logout API error:", error)
  } finally {
    // Clear tokens from cookies
    cookieStorage.removeItem("accessToken")
    cookieStorage.removeItem("refreshToken")
  }
}

/**
 * Get current user
 */
export const getCurrentUser = async (): Promise<User> => {
  const response = await authorizedAPI.get<{ success: boolean; payload: User }>("/auth/me")
  return response.data.payload
}

/**
 * Refresh access token
 */
export const refreshToken = async (): Promise<RefreshTokenResponse> => {
  const refreshToken = cookieStorage.getItem("refreshToken")
  
  if (!refreshToken) {
    throw new Error("No refresh token available")
  }
  
  const response = await authorizedAPI.post<{
    success: boolean
    payload: RefreshTokenResponse
  }>("/auth/refresh-token", { refreshToken })
  
  if (response.data.success && response.data.payload.accessToken) {
    cookieStorage.setItem("accessToken", response.data.payload.accessToken)
  }
  
  return response.data.payload
}

/**
 * Forgot password
 */
export const forgotPassword = async (
  email: string
): Promise<ForgotPasswordResponse> => {
  const response = await unauthorizedAPI.post<ForgotPasswordResponse>(
    "/auth/forgot-password",
    { email } as ForgotPasswordRequest
  )
  return response.data
}

/**
 * Reset password
 */
export const resetPassword = async (
  token: string,
  password: string
): Promise<ResetPasswordResponse> => {
  const response = await unauthorizedAPI.post<ResetPasswordResponse>(
    "/auth/reset-password",
    { token, password } as ResetPasswordRequest
  )
  return response.data
}

