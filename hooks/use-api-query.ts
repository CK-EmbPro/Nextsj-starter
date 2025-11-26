import { useQuery, UseQueryOptions } from "@tanstack/react-query"
import { authorizedAPI, unauthorizedAPI, getAxiosInstance, ApiClientError } from "@/config/api/axios-instance"

/**
 * Custom hook for API GET requests with React Query
 * Automatically determines if route is public or protected
 * 
 * @example
 * // Protected route (sends cookies automatically)
 * const { data, isLoading, error } = useApiQuery<User>('/users/me')
 * 
 * // Public route (no cookies sent)
 * const { data } = useApiQuery<Product[]>('/products')
 * 
 * // Explicitly mark as public
 * const { data } = useApiQuery<Product[]>('/products', { requiresAuth: false })
 */
export function useApiQuery<TData = unknown>(
  endpoint: string,
  options?: Omit<UseQueryOptions<TData, ApiClientError>, "queryKey" | "queryFn"> & {
    requiresAuth?: boolean
  }
) {
  const { requiresAuth, ...queryOptions } = options || {}
  
  return useQuery<TData, ApiClientError>({
    queryKey: [endpoint, requiresAuth],
    queryFn: async () => {
      const instance = requiresAuth !== undefined 
        ? (requiresAuth ? authorizedAPI : unauthorizedAPI)
        : getAxiosInstance(endpoint)
      const response = await instance.get<TData>(endpoint)
      return response.data
    },
    ...queryOptions,
  })
}

/**
 * Hook for public API queries (explicitly no authentication)
 * 
 * @example
 * const { data } = usePublicApiQuery<Product[]>('/products')
 */
export function usePublicApiQuery<TData = unknown>(
  endpoint: string,
  options?: Omit<UseQueryOptions<TData, ApiClientError>, "queryKey" | "queryFn">
) {
  return useQuery<TData, ApiClientError>({
    queryKey: ["public", endpoint],
    queryFn: async () => {
      const response = await unauthorizedAPI.get<TData>(endpoint)
      return response.data
    },
    ...options,
  })
}

/**
 * Hook for public API queries with custom query function
 * Useful when you need custom logic in the query function
 */
export function usePublicApiQueryWithFn<TData = unknown>(
  options: Omit<UseQueryOptions<TData, ApiClientError>, "queryKey"> & {
    queryKey: unknown[]
  }
) {
  return useQuery<TData, ApiClientError>(options)
}

/**
 * Hook for protected API queries (explicitly requires authentication)
 * 
 * @example
 * const { data } = useProtectedApiQuery<User>('/users/me')
 */
export function useProtectedApiQuery<TData = unknown>(
  endpoint: string,
  options?: Omit<UseQueryOptions<TData, ApiClientError>, "queryKey" | "queryFn">
) {
  return useQuery<TData, ApiClientError>({
    queryKey: ["protected", endpoint],
    queryFn: async () => {
      const response = await authorizedAPI.get<TData>(endpoint)
      return response.data
    },
    ...options,
  })
}

/**
 * Hook for protected API queries with custom query function
 * Useful when you need custom logic in the query function
 */
export function useProtectedApiQueryWithFn<TData = unknown>(
  options: Omit<UseQueryOptions<TData, ApiClientError>, "queryKey"> & {
    queryKey: unknown[]
  }
) {
  return useQuery<TData, ApiClientError>(options)
}
