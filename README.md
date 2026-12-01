# E-Commerce Frontend

Storefront and admin frontend (portfolio project) built with **React 19 + Vite +
TypeScript**, consuming a **Spring Boot** REST API.

## Stack

- **React 19** + **Vite** + **TypeScript** (strict mode)
- **React Router v7** (component-based routing)
- **Tailwind CSS v4** (CSS-based config, tokens in `src/index.css`)
- **shadcn/ui** + **Radix UI** (accessible components)
- **TanStack Query v5** (caching and requests)
- **Zustand** (global state: auth + cart, with persistence)
- **React Hook Form + Zod** (forms and validation)
- **Lucide React** (icons)
- **Vitest + Testing Library + jsdom** (tests)
- **ESLint** (flat config) + **Prettier** + **Husky** + **lint-staged**

## Requirements

- Node 20+ (24 recommended)
- pnpm 10+
- Spring Boot API running (defaults to `http://localhost:8080`)

## Getting started

```bash
pnpm install
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
pnpm dev
```

Environment variables (`.env.local`):

```env
VITE_API_URL=
VITE_APP_NAME=Tienda
# VITE_CURRENCY=MXN   # currency used to format prices (optional)
```

> **Note:** leave `VITE_API_URL` empty in development so the Vite proxy
> (`vite.config.ts`) forwards API routes to the backend at `http://localhost:8080`
> (root path, no context-path), which also avoids CORS issues. In production, set
> the absolute backend URL. If you don't use the proxy, the backend must allow the
> Vite origin (`http://localhost:5173`) via `APP_CORS_ALLOWED_ORIGINS`.

## Scripts

```bash
pnpm dev           # dev server
pnpm build         # tsc -b && vite build
pnpm preview       # preview the production build
pnpm lint          # ESLint
pnpm lint:fix      # ESLint with auto-fix
pnpm format        # Prettier (write)
pnpm format:check  # Prettier (check)
pnpm test          # Vitest (watch)
pnpm test:run      # Vitest (CI)
pnpm test:ui       # Vitest UI
```

## Architecture

Feature-based (`src/features/*`), with the `@/*` → `src/*` alias:

```
src/
├── app/            # Providers, router, guards, theme, scroll restoration
├── components/
│   ├── ui/         # Base components (shadcn/ui style)
│   └── common/     # Shared layouts, states and fields (header, admin, QueryBoundary…)
├── features/       # auth, home, products, categories, cart, checkout,
│                   # orders, user, inventory, admin, common
│   └── <feature>/
│       ├── api/        # API calls + query keys
│       ├── schemas/    # Zod schemas (validation + types)
│       ├── hooks/      # Custom hooks (React Query)
│       ├── components/ # Feature components
│       ├── pages/      # Pages/routes
│       └── index.ts    # Public barrel
├── lib/            # HTTP client (fetch + JWT refresh), queryClient, format
├── types/          # Shared types
└── test/           # Vitest setup
```

### HTTP client (`src/lib/api/http.ts`)

- Base URL from `VITE_API_URL` (root, no context-path).
- Injects `Authorization: Bearer <token>` and refreshes it on 401 (single-flight).
- Parses `ProblemDetail` (RFC 7807) errors: `detail` + `errors {field: message}`.

### Authentication

JWT Bearer (`token` + `refreshToken` + `expiresIn`), persisted in `localStorage`
(Zustand). Guest cart is persisted locally and merged into the server cart on
login.

### Backend sync

The frontend mirrors the endpoints under
`…/ecomerce/src/main/java/com/angel/ecomerce/controller`:

- `Auth` (`/auth`): login, register, logout, refresh, verify-email, forgot/reset password.
- `Products` (`/products`): catalog, detail, search, by category, CRUD (admin) with image upload to the bucket.
- `Categories` (`/categories`): listing, CRUD (admin) with image upload to the bucket.
- `Inventory` (`/inventories`): stock (admin).
- `Cart` (`/cart`): per-user cart.
- `Orders` (`/orders`): own orders and admin management.
- `Addresses` (`/addresses`): addresses.
- `Users` (`/users`): profile (me) and users (admin).

## Accessibility

Radix components as the base, visible focus (amber ring), `aria-*` on actions and
`prefers-reduced-motion` support. See `DESIGN.md`.