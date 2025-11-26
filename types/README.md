# Types Documentation

This folder contains all TypeScript types and interfaces organized by domain/feature.

## Structure

```
types/
├── auth/           # Authentication types
│   └── index.ts    # LoginRequest, RegisterRequest, User, etc.
├── property/       # Property types
│   └── index.ts    # Property interfaces
├── index.ts        # Central export point
└── README.md       # This file
```

## Usage

### Import from central index

```typescript
import type { User, LoginRequest, RegisterRequest } from "@/types"
```

### Import from specific domain

```typescript
import type { User, LoginRequest } from "@/types/auth"
```

## Adding New Types

### 1. Create domain folder (if needed)

```bash
types/
└── your-domain/
    └── index.ts
```

### 2. Define types in domain file

```typescript
// types/your-domain/index.ts
export interface YourType {
  id: string
  name: string
}
```

### 3. Export from central index

```typescript
// types/index.ts
export * from "./your-domain"
```

## Best Practices

1. **Organize by domain**: Group related types together (auth, user, product, order, etc.)
2. **Use descriptive names**: `LoginRequest` not `LoginData`
3. **Export from index**: Always export from `types/index.ts` for easy imports
4. **Document complex types**: Add JSDoc comments for complex interfaces
5. **Reuse common types**: Create shared types in a `common` folder if needed
6. **Keep it simple**: One file per domain, export everything from index

## Current Types

### Auth Types (`types/auth/index.ts`)

- `User` - User interface
- `LoginRequest` - Login request payload
- `RegisterRequest` - Register request payload
- `LoginResponse` - Login response
- `RegisterResponse` - Register response
- `ForgotPasswordRequest` - Forgot password request
- `ForgotPasswordResponse` - Forgot password response
- `ResetPasswordRequest` - Reset password request
- `ResetPasswordResponse` - Reset password response
- `RefreshTokenResponse` - Refresh token response

### Property Types (`types/property/index.ts`)

- `Property` - Property interface (example structure)

## Example: Creating User Types

```typescript
// types/user/index.ts
export interface User {
  id: string
  email: string
  name: string
}

export interface CreateUserRequest {
  email: string
  name: string
}

export interface UpdateUserRequest {
  name?: string
  email?: string
}

export interface UserResponse {
  success: boolean
  payload: User
}
```

Then export from `types/index.ts`:

```typescript
export * from "./user"
```

Now you can use:

```typescript
import type { User, CreateUserRequest } from "@/types"
```

