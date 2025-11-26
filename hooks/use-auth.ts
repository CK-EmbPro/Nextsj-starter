"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useApiMutation } from "./use-api-mutation"
import { authorizedAPI, unauthorizedAPI } from "@/config/api/axios-instance"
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
 * Unified authentication hook
 * Provides all auth-related operations in a single hook
 * 
 * @example
 * const auth = useAuth()
 * 
 * // Get current user
 * const { data: user, isLoading } = auth.user
 * 
 * // Login
 * auth.login.mutate({ email: "user@example.com", password: "pass123" })
 * 
 * // Register
 * auth.register.mutate({ email: "user@example.com", password: "pass123" })
 * 
 * // Logout
 * auth.logout.mutate()
 */
export function useAuth() {
  const queryClient = useQueryClient()

  // Get current user
  const user = useQuery<User | null>({
    queryKey: ["auth", "user"],
    queryFn: async () => {
      try {
        const response = await authorizedAPI.get<{ success: boolean; payload: User }>("/auth/me")
        return response.data.payload
      } catch {
        return null
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  // Login mutation
  const login = useApiMutation<LoginResponse, LoginRequest>({
    mutationFn: async (credentials) => {
      const response = await unauthorizedAPI.post<LoginResponse>("/auth/login", credentials)
      return response.data
    },
    onSuccess: (data) => {
      if (data.success && data.payload) {
        queryClient.setQueryData(["auth", "user"], data.payload.user)
        queryClient.invalidateQueries({ queryKey: ["auth"] })
      }
    },
    onError: (error) => {
      console.error("Login error:", error)
    },
    requiresAuth: false,
  })

  // Register mutation
  const register = useApiMutation<RegisterResponse, RegisterRequest>({
    mutationFn: async (data) => {
      const response = await unauthorizedAPI.post<RegisterResponse>("/auth/register", data)
      return response.data
    },
    onSuccess: (data) => {
      if (data.success && data.payload) {
        queryClient.setQueryData(["auth", "user"], data.payload.user)
        queryClient.invalidateQueries({ queryKey: ["auth"] })
      }
    },
    onError: (error) => {
      console.error("Register error:", error)
    },
    requiresAuth: false,
  })

  // Logout mutation
  const logout = useApiMutation<void, void>({
    mutationFn: async () => {
      try {
        await authorizedAPI.post("/auth/logout")
      } catch (error) {
        // Continue with logout even if API call fails
        console.error("Logout API error:", error)
      }
    },
    onSuccess: () => {
      queryClient.clear()
      queryClient.setQueryData(["auth", "user"], null)
    },
    onError: (error) => {
      console.error("Logout error:", error)
      // Clear cache even if API call fails
      queryClient.clear()
      queryClient.setQueryData(["auth", "user"], null)
    },
  })

  // Refresh token mutation
  const refreshToken = useApiMutation<RefreshTokenResponse, void>({
    mutationFn: async () => {
      const response = await authorizedAPI.post<{
        success: boolean
        payload: RefreshTokenResponse
      }>("/auth/refresh-token", {})
      return response.data.payload
    },
    retry: false,
  })

  // Forgot password mutation
  const forgotPassword = useApiMutation<ForgotPasswordResponse, ForgotPasswordRequest>({
    mutationFn: async ({ email }) => {
      const response = await unauthorizedAPI.post<ForgotPasswordResponse>(
        "/auth/forgot-password",
        { email }
      )
      return response.data
    },
    requiresAuth: false,
  })

  // Reset password mutation
  const resetPassword = useApiMutation<ResetPasswordResponse, ResetPasswordRequest>({
    mutationFn: async ({ token, password }) => {
      const response = await unauthorizedAPI.post<ResetPasswordResponse>(
        "/auth/reset-password",
        { token, password }
      )
      return response.data
    },
    requiresAuth: false,
  })

  return {
    // User query
    user,
    
    // Mutations
    login,
    register,
    logout,
    refreshToken,
    forgotPassword,
    resetPassword,
  }
}

