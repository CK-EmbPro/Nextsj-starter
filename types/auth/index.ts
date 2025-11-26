/**
 * Authentication Types and Interfaces
 */

/**
 * User interface
 */
export interface User {
  id: string
  email: string
  name?: string
}

/**
 * Login request interface
 */
export interface LoginRequest {
  email: string
  password: string
}

/**
 * Register request interface
 */
export interface RegisterRequest {
  email: string
  password: string
  name?: string
}

/**
 * Login response interface
 */
export interface LoginResponse {
  success: boolean
  payload: {
    user: User
    accessToken: string
    refreshToken: string
  }
}

/**
 * Register response interface
 */
export interface RegisterResponse {
  success: boolean
  payload: {
    user: User
    accessToken: string
    refreshToken: string
  }
}

/**
 * Forgot password request interface
 */
export interface ForgotPasswordRequest {
  email: string
}

/**
 * Forgot password response interface
 */
export interface ForgotPasswordResponse {
  success: boolean
  message: string
}

/**
 * Reset password request interface
 */
export interface ResetPasswordRequest {
  token: string
  password: string
}

/**
 * Reset password response interface
 */
export interface ResetPasswordResponse {
  success: boolean
  message: string
}

/**
 * Refresh token response interface
 */
export interface RefreshTokenResponse {
  accessToken: string
}

