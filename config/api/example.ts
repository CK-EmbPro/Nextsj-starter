/**
 * Example API usage patterns with axios and cookie-based authentication
 * Demonstrates public vs protected routes
 * 
 * This file demonstrates how to use the API client and React Query hooks
 * with production-ready security practices.
 * You can delete this file once you start building your actual API integrations
 */

"use client"

import { 
  useApiQuery, 
  usePublicApiQuery, 
  useProtectedApiQuery,
  useApiMutation,
  usePublicApiMutation,
  useProtectedApiMutation,
  useAuth 
} from "@/hooks"
import { authorizedAPI, unauthorizedAPI, getAxiosInstance } from "./axios-instance"
import type { User, RegisterRequest } from "@/types/auth"

// Example: Using unified auth hook
export function ExampleAuth() {
  const auth = useAuth()

  const handleLogin = async () => {
    try {
      await auth.login.mutateAsync({
        email: "user@example.com",
        password: "password123",
      })
      // User is now logged in, tokens stored in cookies automatically
    } catch (error) {
      console.error("Login failed:", error)
    }
  }

  const handleRegister = async () => {
    try {
      await auth.register.mutateAsync({
        email: "user@example.com",
        password: "password123",
        name: "John Doe",
      })
    } catch (error) {
      console.error("Registration failed:", error)
    }
  }

  const { data: user, isLoading } = auth.user

  if (isLoading) return <div>Loading...</div>

  if (!user) {
    return (
      <div>
        <button onClick={handleLogin} disabled={auth.login.isPending}>
          {auth.login.isPending ? "Logging in..." : "Login"}
        </button>
        <button onClick={handleRegister} disabled={auth.register.isPending}>
          {auth.register.isPending ? "Registering..." : "Register"}
        </button>
      </div>
    )
  }

  return (
    <div>
      <p>Welcome, {user.email}</p>
      <button onClick={() => auth.logout.mutate()} disabled={auth.logout.isPending}>
        {auth.logout.isPending ? "Logging out..." : "Logout"}
      </button>
    </div>
  )
}

// Example 1: Public route - no authentication required
// Cookies are NOT sent automatically
export function ExamplePublicProducts() {
  // This route is in PUBLIC_ROUTES, so no cookies are sent
  const { data, isLoading, error } = usePublicApiQuery<Product[]>("/products")

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      {data?.map((product) => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  )
}

// Example 2: Protected route - authentication required
// Cookies ARE sent automatically
export function ExampleProtectedUser() {
  // This route is NOT in PUBLIC_ROUTES, so cookies are sent
  const { data, isLoading, error } = useProtectedApiQuery<User>("/users/me")

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>Welcome, {data?.email}</div>
}

// Example 3: Explicitly public route using publicApi
export function ExamplePublicQuery() {
  const { data } = usePublicApiQuery<Product[]>("/products")
  return <div>{data?.length} products</div>
}

// Example 4: Explicitly protected route using protectedApi
export function ExampleProtectedQuery() {
  const { data } = useProtectedApiQuery<User>("/users/me")
  return <div>User: {data?.email}</div>
}

// Example 5: Public mutation (e.g., registration)
export function ExamplePublicMutation() {
  const mutation = usePublicApiMutation<User, RegisterRequest>({
    mutationFn: (data) => unauthorizedAPI.post("/auth/register", data).then(res => res.data),
    onSuccess: (data) => {
      console.log("User registered:", data)
    },
  })

  return (
    <button 
      onClick={() => mutation.mutate({ email: "user@example.com", password: "pass123" })}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? "Registering..." : "Register"}
    </button>
  )
}

// Example 6: Protected mutation (e.g., create order)
export function ExampleProtectedMutation() {
  const mutation = useProtectedApiMutation<Order, CreateOrderRequest>({
    mutationFn: (data) => authorizedAPI.post("/orders", data).then(res => res.data),
    onSuccess: (data) => {
      console.log("Order created:", data)
    },
  })

  return (
    <button 
      onClick={() => mutation.mutate({ productId: "123", quantity: 1 })}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? "Creating..." : "Create Order"}
    </button>
  )
}

// Example 7: Override route protection explicitly
export function ExampleOverrideProtection() {
  // Force public even if route is typically protected
  const { data } = usePublicApiQuery<Product>("/products/123")
  
  // Force protected even if route is typically public
  const { data: userData } = useProtectedApiQuery<User>("/users/me")
  
  return <div>Products and User data</div>
}

// Type definitions (examples)
// Note: User and RegisterRequest are imported from @/types/auth
// The following types are examples - move them to types folder when actually used

interface Product {
  id: string
  name: string
  price: number
}

interface Order {
  id: string
  userId: string
  total: number
}

interface CreateOrderRequest {
  productId: string
  quantity: number
}

