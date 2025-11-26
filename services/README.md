# Services

This folder contains service modules that handle API calls to the backend.

## Structure

Each service file corresponds to a domain/feature area:

- `auth.service.ts` - Authentication services (login, register, logout, etc.)
- More services can be added as needed (e.g., `user.service.ts`, `product.service.ts`)

## Usage

### In Components

```typescript
import { useLogin, useAuth } from "@/hooks"

function LoginForm() {
  const loginMutation = useLogin()
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await loginMutation.mutateAsync({
      email: "user@example.com",
      password: "password123"
    })
  }
  
  return <form onSubmit={handleSubmit}>...</form>
}
```

### Direct Service Calls

```typescript
import { login, getCurrentUser } from "@/services/auth.service"

// Direct service call (not recommended for React components, use hooks instead)
const response = await login({ email: "user@example.com", password: "pass" })
```

## Creating New Services

1. Create a new service file (e.g., `user.service.ts`)
2. Import axios instances from `@/config/api/axios-instance`
3. Define service functions
4. Export from `services/index.ts`
5. Create corresponding hooks in `hooks/` folder

### Example Service

```typescript
// services/user.service.ts
import { authorizedAPI } from "@/config/api/axios-instance"

export interface User {
  id: string
  email: string
  name: string
}

export const getUser = async (id: string): Promise<User> => {
  const response = await authorizedAPI.get<{ success: boolean; payload: User }>(`/users/${id}`)
  return response.data.payload
}

export const updateUser = async (id: string, data: Partial<User>): Promise<User> => {
  const response = await authorizedAPI.put<{ success: boolean; payload: User }>(`/users/${id}`, data)
  return response.data.payload
}
```

### Example Hook

```typescript
// hooks/use-user-service.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getUser, updateUser, type User } from "@/services/user.service"

export function useUser(userId: string) {
  return useQuery({
    queryKey: ["user", userId],
    queryFn: () => getUser(userId),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<User> }) => 
      updateUser(id, data),
    onSuccess: (data) => {
      queryClient.setQueryData(["user", data.id], data)
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })
}
```

## Best Practices

1. **Use hooks in components**: Always use React Query hooks in components, not direct service calls
2. **Type everything**: Define TypeScript interfaces for all request/response types
3. **Handle errors**: Services should throw errors that hooks can catch
4. **Consistent response format**: Assume backend returns `{ success: boolean, payload: T }` format
5. **Use appropriate axios instance**: Use `authorizedAPI` for protected routes, `unauthorizedAPI` for public routes

