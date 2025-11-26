# Authentication Guide

This guide explains how authentication works in this application using secure cookie-based authentication.

## Overview

The application uses **httpOnly cookies** to store authentication tokens securely. This approach provides better security than localStorage by preventing XSS attacks.

## How It Works

### 1. Login Flow

```typescript
// Client-side login
import { useLogin } from '@/hooks'

function LoginForm() {
  const loginMutation = useLogin()
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const user = await loginMutation.mutateAsync({
        email: "user@example.com",
        password: "password123"
      })
      // User is logged in, cookies are set automatically
      console.log("Logged in as:", user.email)
    } catch (error) {
      console.error("Login failed:", error)
    }
  }
  
  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
    </form>
  )
}
```

**What happens:**
1. Client calls `/api/auth/login` with credentials
2. Server forwards request to backend API
3. Backend returns access token and refresh token
4. Server sets httpOnly cookies with tokens
5. Client receives user data (no tokens exposed)

### 2. Making Authenticated API Calls

```typescript
// Cookies are automatically sent with requests
import { useApiQuery } from '@/hooks'

function UserProfile() {
  // Cookie is automatically included in the request
  const { data: user, isLoading } = useApiQuery<User>('/users/me')
  
  if (isLoading) return <div>Loading...</div>
  return <div>Welcome, {user?.email}</div>
}
```

**What happens:**
1. Browser automatically includes cookies in the request
2. Backend reads token from cookie
3. Backend validates token and returns data
4. No manual token management needed

### 3. Logout Flow

```typescript
import { useLogout } from '@/hooks'

function LogoutButton() {
  const logoutMutation = useLogout()
  
  return (
    <button onClick={() => logoutMutation.mutate()}>
      Logout
    </button>
  )
}
```

**What happens:**
1. Client calls `/api/auth/logout`
2. Server optionally invalidates token on backend
3. Server clears cookies
4. Client state is cleared

### 4. Token Refresh

```typescript
import { useRefreshToken } from '@/hooks'

// Automatically refresh token when it expires
const refreshMutation = useRefreshToken()
await refreshMutation.mutateAsync()
```

**What happens:**
1. Client calls `/api/auth/refresh` with refresh token cookie
2. Backend validates refresh token
3. Backend returns new access token
4. Server updates access token cookie

## API Routes

### `/api/auth/login` (POST)

Logs in a user and sets secure cookies.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "123",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Cookies Set:**
- `auth-token`: Access token (httpOnly, secure, 7 days)
- `refresh-token`: Refresh token (httpOnly, secure, 30 days)

### `/api/auth/logout` (POST)

Logs out the current user and clears cookies.

**Response:**
```json
{
  "message": "Logged out successfully"
}
```

### `/api/auth/refresh` (POST)

Refreshes the access token using the refresh token.

**Response:**
```json
{
  "message": "Token refreshed successfully"
}
```

### `/api/auth/me` (GET)

Gets the current authenticated user.

**Response:**
```json
{
  "id": "123",
  "email": "user@example.com",
  "name": "John Doe"
}
```

## Security Features

### Cookie Configuration

```typescript
{
  httpOnly: true,        // Cannot be accessed via JavaScript (XSS protection)
  secure: true,          // Only sent over HTTPS (production)
  sameSite: "lax",      // CSRF protection
  path: "/",            // Cookie path
  maxAge: 604800        // 7 days (access token)
}
```

### Why httpOnly Cookies?

1. **XSS Protection**: JavaScript cannot access httpOnly cookies, preventing token theft via XSS attacks
2. **Automatic Handling**: Browser automatically sends cookies with requests
3. **Server-Side Access**: Server can read cookies for SSR and API routes
4. **No Manual Management**: No need to manually add tokens to headers

### Security Headers

The application includes comprehensive security headers:
- HSTS (HTTP Strict Transport Security)
- X-Frame-Options
- X-Content-Type-Options
- X-XSS-Protection
- Referrer-Policy
- Permissions-Policy

## Backend Requirements

Your backend API should:

1. **Accept tokens from cookies**: Read `auth-token` cookie instead of Authorization header
2. **Set cookies on login**: Return tokens that the Next.js API route can set as cookies
3. **Validate tokens**: Verify token signature and expiration
4. **Support refresh tokens**: Implement refresh token endpoint
5. **Handle CORS**: Allow credentials from your frontend domain

### Example Backend Cookie Reading

```javascript
// Express.js example
app.get('/api/users/me', (req, res) => {
  const token = req.cookies['auth-token']
  if (!token) {
    return res.status(401).json({ message: 'Not authenticated' })
  }
  
  // Verify token
  const user = verifyToken(token)
  res.json(user)
})
```

## Environment Variables

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3001/api

# CORS allowed origins (comma-separated)
ALLOWED_ORIGINS=http://localhost:3000,https://yourdomain.com
```

## Best Practices

1. ✅ Always use `credentials: "include"` in fetch calls
2. ✅ Never store tokens in localStorage or sessionStorage
3. ✅ Use HTTPS in production (required for secure cookies)
4. ✅ Implement token refresh before expiration
5. ✅ Handle 401 errors gracefully (redirect to login)
6. ✅ Clear all queries on logout
7. ✅ Validate tokens on the backend
8. ✅ Use short-lived access tokens (7 days)
9. ✅ Use longer-lived refresh tokens (30 days)

## Troubleshooting

### Cookies not being sent

- Ensure `credentials: "include"` is set in fetch options
- Check that the API URL matches the cookie domain
- Verify HTTPS is used in production (required for secure cookies)

### 401 Unauthorized errors

- Token may be expired - implement token refresh
- Check backend is reading cookies correctly
- Verify cookie name matches (`auth-token`)

### CORS issues

- Set `ALLOWED_ORIGINS` environment variable
- Ensure backend allows credentials in CORS headers
- Check that frontend and backend domains are configured correctly

