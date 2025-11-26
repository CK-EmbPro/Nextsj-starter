import { useMutation, UseMutationOptions } from "@tanstack/react-query"
import { authorizedAPI, unauthorizedAPI, getAxiosInstance, ApiClientError } from "@/config/api/axios-instance"

/**
 * Custom hook for API mutations (POST, PUT, PATCH, DELETE) with React Query
 * Automatically determines if route is public or protected
 * 
 * @example
 * // Protected route (sends cookies automatically)
 * const mutation = useApiMutation<User, CreateUserRequest>({
 *   mutationFn: (data) => authorizedAPI.post('/users', data).then(res => res.data)
 * })
 * 
 * // Public route (no cookies sent)
 * const mutation = useApiMutation<User, RegisterRequest>({
 *   mutationFn: (data) => unauthorizedAPI.post('/auth/register', data).then(res => res.data)
 * })
 */
export function useApiMutation<
  TData = unknown,
  TVariables = unknown,
  TContext = unknown
>(
  options: UseMutationOptions<TData, ApiClientError, TVariables, TContext> & {
    requiresAuth?: boolean
  }
) {
  return useMutation<TData, ApiClientError, TVariables, TContext>(options)
}

/**
 * Hook for public API mutations (explicitly no authentication)
 * 
 * @example
 * const mutation = usePublicApiMutation<User, RegisterRequest>({
 *   mutationFn: (data) => unauthorizedAPI.post('/auth/register', data).then(res => res.data)
 * })
 */
export function usePublicApiMutation<
  TData = unknown,
  TVariables = unknown,
  TContext = unknown
>(
  options: UseMutationOptions<TData, ApiClientError, TVariables, TContext>
) {
  return useMutation<TData, ApiClientError, TVariables, TContext>(options)
}

/**
 * Hook for protected API mutations (explicitly requires authentication)
 * 
 * @example
 * const mutation = useProtectedApiMutation<Order, CreateOrderRequest>({
 *   mutationFn: (data) => authorizedAPI.post('/orders', data).then(res => res.data)
 * })
 */
export function useProtectedApiMutation<
  TData = unknown,
  TVariables = unknown,
  TContext = unknown
>(
  options: UseMutationOptions<TData, ApiClientError, TVariables, TContext>
) {
  return useMutation<TData, ApiClientError, TVariables, TContext>(options)
}

