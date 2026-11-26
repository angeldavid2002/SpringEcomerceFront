# E-Commerce Frontend

Frontend de e-commerce (portafolio) construido con **React 19 + Vite + TypeScript**,
consumiendo una API REST en **Spring Boot**.

## Stack

- **React 19** + **Vite** + **TypeScript** (modo estricto)
- **React Router v7** (enrutamiento basado en componentes)
- **Tailwind CSS v4** (configuración por CSS, tokens en `src/index.css`)
- **shadcn/ui** + **Radix UI** (componentes accesibles)
- **TanStack Query v5** (caché y peticiones)
- **Zustand** (estado global: auth + carrito, con persistencia)
- **React Hook Form + Zod** (formularios y validación)
- **Lucide React** (iconografía)
- **Vitest + Testing Library + jsdom** (tests)
- **ESLint** (flat config) + **Prettier** + **Husky** + **lint-staged**

## Requisitos

- Node 20+ (recomendado 24)
- pnpm 10+
- API Spring Boot corriendo (por defecto en `http://localhost:8080`)

## Puesta en marcha

```bash
pnpm install
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
pnpm dev
```

Variables de entorno (`.env.local`):

```env
VITE_API_URL=http://localhost:8080
VITE_APP_NAME=Tienda
# VITE_CURRENCY=MXN   # moneda para formatear precios (opcional)
```

> **CORS:** el backend debe permitir el origen del dev server de Vite
> (por defecto `http://localhost:5173`). Configúralo en el backend con
> `APP_CORS_ALLOWED_ORIGINS=http://localhost:5173`.

## Scripts

```bash
pnpm dev          # servidor de desarrollo
pnpm build        # tsc -b && vite build
pnpm preview      # previsualizar el build
pnpm lint         # ESLint
pnpm lint:fix     # ESLint con auto-fix
pnpm format       # Prettier
pnpm test         # Vitest (watch)
pnpm test:run     # Vitest (CI)
```

## Arquitectura

Basada en features (`src/features/*`), con alias `@/*` → `src/*`:

```
src/
├── app/            # Providers, router, guards, tema, scroll
├── components/
│   ├── ui/         # Componentes base (shadcn/ui style)
│   └── common/     # Layouts y estados comunes (header, admin, QueryBoundary…)
├── features/       # auth, home, products, categories, cart, checkout,
│                   # orders, user, inventory, admin, common
│   └── <feature>/
│       ├── api/        # Llamadas API + query keys
│       ├── schemas/    # Esquemas Zod (validación + tipos)
│       ├── hooks/      # Custom hooks (React Query)
│       ├── store/      # Zustand (auth, guest cart)
│       ├── components/ # Componentes del feature
│       ├── pages/      # Páginas/rutas
│       └── index.ts    # Barrel público
├── lib/            # Cliente HTTP (fetch + refresh JWT), queryClient, format
├── store/          # (estado global si se requiere fuera de features)
├── types/          # Tipos compartidos verificables contra el backend
└── utils/          # Utilidades puras
```

### Cliente HTTP (`src/lib/api/http.ts`)

- Base URL desde `VITE_API_URL` (raíz, sin `context-path`).
- Inyecta `Authorization: Bearer <token>` y refresca el token en 401 (single-flight).
- Parsea errores `ProblemDetail` (RFC 7807): `detail` + `errors {campo: mensaje}`.

### Autenticación

JWT Bearer (`token` + `refreshToken` + `expiresIn`). Los tokens se persisten en
`localStorage` (Zustand). Carrito: invitado persistido en local; al iniciar sesión
se vuelca en el carrito del servidor.

### Sincronización con el backend

El front se sincroniza contra los endpoints en
`…/ecomerce/src/main/java/com/angel/ecomerce/controller`:

- `Auth` (`/auth`): login, register, logout, refresh, verify-email, forgot/reset.
- `Products` (`/products`): catálogo, detalle, búsqueda, por categoría, CRUD (admin).
- `Categories` (`/categories`): listado, CRUD (admin).
- `Inventory` (`/inventories`): stock (admin).
- `Cart` (`/cart`): carrito por usuario.
- `Orders` (`/orders`): pedidos propios y administración.
- `Addresses` (`/addresses`): direcciones.
- `Users` (`/users`): perfil (me) y usuarios (admin).

## Accesibilidad

Componentes Radix como base, foco visible (anillo ámbar), `aria-*` en acciones y
respeto por `prefers-reduced-motion`. Ver `DESIGN.md`.