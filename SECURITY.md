# Security Best Practices

This document outlines the security measures implemented in this Next.js application.

## Authentication & Authorization

### Cookie-Based Authentication

The application uses **httpOnly cookies** for authentication tokens instead of localStorage to prevent XSS attacks.

#### Key Security Features:

1. **httpOnly Cookies**: Tokens are stored in httpOnly cookies, which cannot be accessed via JavaScript, preventing XSS attacks.

2. **Secure Flag**: In production, cookies are marked as `Secure`, ensuring they are only sent over HTTPS connections.

3. **SameSite Protection**: Cookies use `SameSite=Lax` to protect against CSRF attacks while maintaining usability.

4. **Automatic Cookie Handling**: Cookies are automatically sent with requests via the browser's cookie mechanism - no manual token management needed.

### Cookie Configuration

```typescript
{
  httpOnly: true,        // Prevents JavaScript access
  secure: true,          // HTTPS only (production)
  sameSite: "lax",      // CSRF protection
  path: "/",            // Cookie path
  maxAge: 604800        // 7 days for access token
}
```

## Security Headers

The application includes comprehensive security headers:

- **Strict-Transport-Security (HSTS)**: Forces HTTPS connections
- **X-Frame-Options**: Prevents clickjacking attacks
- **X-Content-Type-Options**: Prevents MIME type sniffing
- **X-XSS-Protection**: Enables browser XSS filtering
- **Referrer-Policy**: Controls referrer information
- **Permissions-Policy**: Restricts browser features

## API Security

### Client-Side API Calls

- All API calls include `credentials: "include"` to ensure cookies are sent
- No tokens are stored in localStorage or sessionStorage
- Automatic cookie handling by the browser

### Server-Side API Calls

- Server-side API routes manually forward cookies to backend services
- Proper error handling for authentication failures
- Token refresh mechanism for expired tokens

## Environment Variables

Sensitive configuration is stored in environment variables:

- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NODE_ENV`: Environment (development/production)

**Never commit sensitive data to version control.**

## CORS Configuration

CORS is configured via middleware to allow only trusted origins:

```typescript
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || []
```

Set `ALLOWED_ORIGINS` in your environment variables.

## Best Practices

1. **Never store tokens in localStorage**: Use httpOnly cookies instead
2. **Always use HTTPS in production**: Required for secure cookies
3. **Validate all inputs**: Server-side validation is essential
4. **Implement rate limiting**: Protect against brute force attacks
5. **Use CSRF tokens**: For state-changing operations (if needed)
6. **Regular security updates**: Keep dependencies up to date
7. **Monitor and log**: Track authentication failures and suspicious activity

## Token Refresh

The application includes a token refresh mechanism:

- Access tokens expire after 7 days
- Refresh tokens expire after 30 days
- Automatic refresh on 401 responses (can be implemented)
- Secure token storage in httpOnly cookies

## Production Checklist

- [ ] HTTPS is enabled
- [ ] Environment variables are properly configured
- [ ] CORS origins are restricted
- [ ] Security headers are active
- [ ] Cookie secure flag is enabled
- [ ] Error messages don't leak sensitive information
- [ ] Rate limiting is implemented
- [ ] Logging and monitoring are configured
- [ ] Dependencies are up to date
- [ ] Regular security audits are performed

## Reporting Security Issues

If you discover a security vulnerability, please report it responsibly. Do not create public GitHub issues for security vulnerabilities.

