# Vistally Client

A production-ready Next.js application built with TypeScript, Tailwind CSS, shadcn/ui, and React Query, featuring secure cookie-based authentication.

## Tech Stack

- **Next.js 14** - React framework with App Router
- **i18n** - Internationaslisation with 3 languages(french, english and Kinyarwanda)
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **React Query** - Powerful data synchronization for React
- **Docker** - Containerization for development and production
- **Secure Cookies** - httpOnly cookie-based authentication (XSS protection)

## Getting Started

### Prerequisites

- Node.js 20 or higher
- npm, yarn, or pnpm
- Docker and Docker Compose (for containerized development)

### Installation

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file:

```bash
cp .env.example .env.local
```

3. Update `.env.local` with your configuration values.

### Development

#### Local Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

#### Docker Development

Start the development environment with Docker:

```bash
docker-compose -f docker-compose.dev.yml up --build
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### Production

#### Build

```bash
npm run build
```

#### Start Production Server

```bash
npm start
```

#### Docker Production

Build and run the production container:

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript type checking

## Project Structure

```
.
├── app/                    # Next.js App Router pages
│   ├── globals.css        # Global styles with Tailwind
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # React components
│   ├── providers/         # Context providers
│   └── ui/               # shadcn/ui components (add via CLI)
├── hooks/                # Custom React hooks
│   ├── use-api-query.ts  # React Query hook for GET requests
│   └── use-api-mutation.ts # React Query hook for mutations
├── lib/                  # Utility functions
│   ├── api/              # API client configuration
│   └── utils.ts          # Utility functions (cn, etc.)
└── public/               # Static assets
```

## Adding shadcn/ui Components

To add shadcn/ui components, use the CLI:

```bash
npx shadcn-ui@latest add [component-name]
```

Example:

```bash
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add dialog
```

## API Integration

The project includes a production-ready API client with secure cookie-based authentication and React Query hooks.

### Authentication

The application uses **httpOnly cookies** for secure token storage (prevents XSS attacks):

```typescript
// Login
import { useLogin } from '@/hooks'

const loginMutation = useLogin()
await loginMutation.mutateAsync({
  email: "user@example.com",
  password: "password123"
})

// Logout
import { useLogout } from '@/hooks'
const logoutMutation = useLogout()
logoutMutation.mutate()

// Get current user
import { useAuth } from '@/hooks'
const { data: user } = useAuth()
```

### API Calls

The API client automatically differentiates between public and protected routes:

**Public Routes** (no authentication):
- Do NOT send cookies/credentials
- Examples: `/products`, `/auth/login`, `/health`

**Protected Routes** (authentication required):
- DO send cookies/credentials automatically
- Examples: `/users/me`, `/orders`, `/cart`

```typescript
// Public route - no cookies sent
import { usePublicApiQuery } from '@/hooks'
const { data } = usePublicApiQuery<Product[]>('/products')

// Protected route - cookies sent automatically
import { useProtectedApiQuery } from '@/hooks'
const { data: user } = useProtectedApiQuery<User>('/users/me')

// Automatic detection (recommended)
import { useApiQuery } from '@/hooks'
const { data } = useApiQuery<Product[]>('/products')  // Public
const { data: user } = useApiQuery<User>('/users/me')  // Protected

// Using mutations
import { useProtectedApiMutation } from '@/hooks'
import { authorizedAPI } from '@/config/api/axios-instance'

const mutation = useProtectedApiMutation({
  mutationFn: (data) => authorizedAPI.post('/orders', data).then(res => res.data)
})
```

See [config/api/README.md](./config/api/README.md) for detailed API documentation.

### Security Features

- ✅ httpOnly cookies (XSS protection)
- ✅ Secure flag in production (HTTPS only)
- ✅ SameSite protection (CSRF protection)
- ✅ Security headers (HSTS, X-Frame-Options, etc.)
- ✅ No localStorage token storage

See [SECURITY.md](./SECURITY.md) for detailed security documentation.

## Docker

### Development

- Uses `Dockerfile.dev` for faster development builds
- Hot reload enabled with volume mounts
- Accessible at `http://localhost:3000`

### Production

- Uses multi-stage `Dockerfile` for optimized production builds
- Smaller image size with standalone Next.js output
- Health checks included

## Environment Variables

Create `.env.local` for development or `.env.production` for production:

- `NEXT_PUBLIC_API_URL` - API base URL

## License

MIT

