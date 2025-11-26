# API Client Documentation

## Route Protection

The API client automatically differentiates between **public** and **protected** routes:

- **Public routes**: Do NOT send cookies/credentials (no authentication)
- **Protected routes**: DO send cookies/credentials (authentication required)

### Route Configuration

Routes are configured in `config/api/axios-instance.ts`:

```typescript
// Public routes (no authentication)
export const PUBLIC_ROUTES = [
  "/auth/login",
  "/auth/register",
  "/products",
  "/health",
  // ... more routes
]

// Protected routes (authentication required)
// Any route NOT in PUBLIC_ROUTES is considered protected by default
```

### Automatic Detection

The API client automatically determines if a route is public or protected:

```typescript
// Public route - no cookies sent
api.get("/products")  // Automatically detected as public

// Protected route - cookies sent automatically
api.get("/users/me")  // Automatically detected as protected
```

### Explicit Control

You can explicitly control route protection:

```typescript
// Force public (no cookies)
api.get("/some-route", { requiresAuth: false })

// Force protected (send cookies)
api.get("/some-route", { requiresAuth: true })
```

## API Methods

### Standard API (`api`)

Automatically determines route protection based on configuration:

```typescript
import { authorizedAPI, unauthorizedAPI, getAxiosInstance } from "@/config/api/axios-instance"

// Public route - no cookies
const products = await unauthorizedAPI.get<Product[]>("/products").then(res => res.data)

// Protected route - cookies sent
const user = await authorizedAPI.get<User>("/users/me").then(res => res.data)

// Automatic detection based on route
const instance = getAxiosInstance("/products") // Returns unauthorizedAPI
const data = await instance.get("/products").then(res => res.data)
```

### Public API (`publicApi`)

Explicitly for public routes - never sends cookies:

```typescript
import { unauthorizedAPI } from "@/config/api/axios-instance"

// No cookies sent, even if route is in PROTECTED_ROUTES
const products = await unauthorizedAPI.get<Product[]>("/products").then(res => res.data)
```

### Protected API (`protectedApi`)

Explicitly for protected routes - always sends cookies:

```typescript
import { authorizedAPI } from "@/config/api/axios-instance"

// Cookies always sent, even if route is in PUBLIC_ROUTES
const user = await authorizedAPI.get<User>("/users/me").then(res => res.data)
```

## React Query Hooks

### Automatic Detection Hooks

```typescript
import { useApiQuery, useApiMutation } from "@/hooks"

// Automatically detects if route is public or protected
const { data } = useApiQuery<Product[]>("/products")  // Public
const { data: user } = useApiQuery<User>("/users/me")  // Protected

// Explicit override
const { data } = useApiQuery("/route", { requiresAuth: false })
```

### Explicit Hooks

```typescript
import { 
  usePublicApiQuery, 
  useProtectedApiQuery,
  usePublicApiMutation,
  useProtectedApiMutation 
} from "@/hooks"

// Public routes
const { data } = usePublicApiQuery<Product[]>("/products")
const mutation = usePublicApiMutation({
  mutationFn: (data) => unauthorizedAPI.post("/auth/register", data).then(res => res.data)
})

// Protected routes
const { data: user } = useProtectedApiQuery<User>("/users/me")
const mutation = useProtectedApiMutation({
  mutationFn: (data) => authorizedAPI.post("/orders", data).then(res => res.data)
})
```

## Examples

### Public Route Example

```typescript
// Product listing (public)
function ProductList() {
  const { data: products, isLoading } = usePublicApiQuery<Product[]>("/products")
  
  if (isLoading) return <div>Loading...</div>
  
  return (
    <div>
      {products?.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  )
}
```

### Protected Route Example

```typescript
// User profile (protected)
function UserProfile() {
  const { data: user, isLoading } = useProtectedApiQuery<User>("/users/me")
  
  if (isLoading) return <div>Loading...</div>
  
  return <div>Welcome, {user?.email}</div>
}
```

### Registration Example (Public Mutation)

```typescript
function RegisterForm() {
  const mutation = usePublicApiMutation<User, RegisterRequest>({
    mutationFn: (data) => unauthorizedAPI.post("/auth/register", data).then(res => res.data),
    onSuccess: (user) => {
      console.log("Registered:", user)
    },
  })
  
  return (
    <form onSubmit={(e) => {
      e.preventDefault()
      mutation.mutate({
        email: "user@example.com",
        password: "password123"
      })
    }}>
      {/* form fields */}
    </form>
  )
}
```

### Create Order Example (Protected Mutation)

```typescript
function CreateOrderButton({ productId }: { productId: string }) {
  const mutation = useProtectedApiMutation<Order, CreateOrderRequest>({
    mutationFn: (data) => authorizedAPI.post("/orders", data).then(res => res.data),
    onSuccess: (order) => {
      console.log("Order created:", order)
    },
  })
  
  return (
    <button 
      onClick={() => mutation.mutate({ productId, quantity: 1 })}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? "Creating..." : "Add to Cart"}
    </button>
  )
}
```

## Adding New Routes

### Adding Public Routes

Edit `config/api/axios-instance.ts` and add routes to the `PUBLIC_ROUTES` array:

```typescript
export const PUBLIC_ROUTES = [
  // ... existing routes
  "/new-public-route",
  "/another/public/route",
] as const
```

### Protected Routes

Protected routes don't need to be explicitly listed - any route NOT in `PUBLIC_ROUTES` is automatically protected.

## Best Practices

1. **Use route configuration**: Add routes to `PUBLIC_ROUTES` for automatic detection
2. **Use explicit hooks**: Use `usePublicApiQuery` or `useProtectedApiQuery` for clarity
3. **Override when needed**: Use `requiresAuth` option to override automatic detection
4. **Keep routes organized**: Group related routes together in the configuration
5. **Document exceptions**: Comment why a route is public or protected if it's not obvious

## Security Notes

- Public routes never send cookies, preventing unnecessary token exposure
- Protected routes always send cookies, ensuring authentication
- Route protection is determined at request time, not build time
- You can override protection on a per-request basis if needed

