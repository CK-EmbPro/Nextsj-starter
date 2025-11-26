# Hooks Documentation

## Modular Hook Pattern

All hooks follow a modular pattern where related operations are grouped into a single hook that returns an object with methods.

## Authentication Hook

### `useAuth()`

Unified authentication hook that provides all auth-related operations.

```typescript
import { useAuth } from "@/hooks"

function AuthComponent() {
  const auth = useAuth()
  
  // Get current user
  const { data: user, isLoading, error } = auth.user
  
  // Login
  const handleLogin = () => {
    auth.login.mutate({
      email: "user@example.com",
      password: "password123"
    })
  }
  
  // Register
  const handleRegister = () => {
    auth.register.mutate({
      email: "user@example.com",
      password: "password123",
      name: "John Doe"
    })
  }
  
  // Logout
  const handleLogout = () => {
    auth.logout.mutate()
  }
  
  // Check mutation states
  if (auth.login.isPending) return <div>Logging in...</div>
  if (auth.register.isPending) return <div>Registering...</div>
  
  return (
    <div>
      {user ? (
        <div>
          <p>Welcome, {user.email}</p>
          <button onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <div>
          <button onClick={handleLogin}>Login</button>
          <button onClick={handleRegister}>Register</button>
        </div>
      )}
    </div>
  )
}
```

### Available Methods

- `auth.user` - Query for current user
- `auth.login` - Login mutation
- `auth.register` - Register mutation
- `auth.logout` - Logout mutation
- `auth.refreshToken` - Refresh token mutation
- `auth.forgotPassword` - Forgot password mutation
- `auth.resetPassword` - Reset password mutation

## Creating Custom Service Hooks

Follow this pattern to create hooks for other services:

### Example: User Service Hook

```typescript
// hooks/use-user.ts
"use client"

import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useApiMutation } from "./use-api-mutation"
import { useProtectedApiQuery } from "./use-api-query"
import { authorizedAPI } from "@/config/api/axios-instance"

interface User {
  id: string
  email: string
  name: string
}

interface CreateUserRequest {
  email: string
  name: string
}

interface UpdateUserRequest {
  name?: string
  email?: string
}

export function useUser(userId?: string) {
  const queryClient = useQueryClient()

  // Get user(s)
  const user = useProtectedApiQuery<User | null>({
    endpoint: userId ? `/users/${userId}` : "/users/me",
    queryKey: ["user", userId || "me"],
    queryFn: async () => {
      const response = await authorizedAPI.get<{ success: boolean; payload: User }>(
        userId ? `/users/${userId}` : "/users/me"
      )
      return response.data.payload
    },
    enabled: !!userId || true, // Only fetch if userId provided or fetch current user
  })

  // Get all users
  const users = useProtectedApiQuery<User[]>({
    endpoint: "/users",
    queryKey: ["users"],
    queryFn: async () => {
      const response = await authorizedAPI.get<{ success: boolean; payload: User[] }>("/users")
      return response.data.payload
    },
  })

  // Create user
  const create = useApiMutation<User, CreateUserRequest>({
    mutationFn: async (data) => {
      const response = await authorizedAPI.post<{ success: boolean; payload: User }>(
        "/users",
        data
      )
      return response.data.payload
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  // Update user
  const update = useApiMutation<User, UpdateUserRequest & { id: string }>({
    mutationFn: async ({ id, ...data }) => {
      const response = await authorizedAPI.put<{ success: boolean; payload: User }>(
        `/users/${id}`,
        data
      )
      return response.data.payload
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["user", data.id], data)
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  // Delete user
  const remove = useApiMutation<void, string>({
    mutationFn: async (id) => {
      await authorizedAPI.delete(`/users/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  return {
    user,
    users,
    create,
    update,
    remove,
  }
}
```

### Usage Example

```typescript
import { useUser } from "@/hooks"

function UserComponent() {
  const user = useUser() // Get current user
  // or
  const user = useUser("123") // Get specific user
  
  // Get user data
  const { data: currentUser, isLoading } = user.user
  
  // Get all users
  const { data: allUsers } = user.users
  
  // Create user
  user.create.mutate({
    email: "new@example.com",
    name: "New User"
  })
  
  // Update user
  user.update.mutate({
    id: "123",
    name: "Updated Name"
  })
  
  // Delete user
  user.remove.mutate("123")
  
  return <div>...</div>
}
```

## Base Hooks

### `useApiQuery`

Base hook for API queries with automatic route detection.

```typescript
import { useApiQuery } from "@/hooks"

const { data, isLoading, error } = useApiQuery<User>("/users/me")
```

### `useApiMutation`

Base hook for API mutations with automatic route detection.

```typescript
import { useApiMutation } from "@/hooks"
import { authorizedAPI, unauthorizedAPI, getAxiosInstance } from "@/config/api/axios-instance"

const mutation = useApiMutation<User, CreateUserRequest>({
  mutationFn: (data) => authorizedAPI.post("/users", data).then(res => res.data)
})
```

## Best Practices

1. **Group related operations**: All operations for a service should be in one hook
2. **Use descriptive method names**: `create`, `update`, `remove` instead of `add`, `edit`, `delete`
3. **Return query and mutation objects**: Make them accessible as properties
4. **Handle cache invalidation**: Update query cache on mutations
5. **Type everything**: Use TypeScript interfaces for all data types
6. **Consistent naming**: Use the service name for the hook (e.g., `useUser`, `useProduct`, `useOrder`)

