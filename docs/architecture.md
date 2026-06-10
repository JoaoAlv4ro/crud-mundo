# Architecture

Monorepo gerenciado por **Turborepo** + **npm workspaces**.

```
crud-mundo/
├── apps/
│   ├── api/          # Express 5 (REST API, porta 3001)
│   └── web/          # Next.js 16 (App Router, porta 3000)
├── packages/
│   ├── database/     # Prisma client + schema + migrations
│   ├── shared/       # Zod schemas compartilhados
│   ├── ui/           # Componentes React (Button, Input, Card, Dialog)
│   ├── eslint-config # ESLint presets compartilhados
│   └── typescript-config # TSConfigs base
├── turbo.json        # Pipeline config
└── package.json      # Root workspace config
```

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 19, Next.js 16, Tailwind CSS v4 |
| Backend | Express 5, TypeScript (ESM) |
| ORM | Prisma + PostgreSQL |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Validation | Zod (via `@repo/shared`) |
| Logging | Pino + pino-pretty |
| UI | Radix primitives (`@radix-ui/react-dialog`, `@radix-ui/react-slot`), lucide-react icons, Sonner toasts |
| Monorepo | Turborepo, npm workspaces |

---

## Data Flow

```
Browser
  │
  ├── Next.js (port 3000)
  │     ├── Pages (server/client components)
  │     ├── @repo/ui (components)
  │     ├── Tailwind CSS
  │     └── apiFetch → fetch() with Bearer token
  │
  └── Express API (port 3001)
        ├── auth routes (register, login, me)
        ├── authMiddleware (JWT verify)
        ├── Zod validation (via @repo/shared)
        ├── Prisma → PostgreSQL
        └── Pino logger
```

## Data Model

```
Continent (1) ──── (N) Country (1) ──── (N) City
```

- **Continent**: id, name (unique), description
- **Country**: id, name (unique), population, officialLanguage, currency, continentId (FK)
- **City**: id, name, population, latitude, longitude, countryId (FK) — unique constraint on [name, countryId]

## Auth Flow

1. User registers (`POST /api/auth/register`)
2. User logs in (`POST /api/auth/login`) → receives JWT token
3. Token stored in `localStorage` under key `"token"`
4. Subsequent requests include `Authorization: Bearer <token>`
5. `apiFetch` helper auto-injects token and handles 401 by clearing token + redirecting to `/login`
6. Login/register pages redirect to `/dashboard` if already authenticated
7. Logout clears token and redirects to `/login`

## External APIs

| API | Endpoint | Purpose |
|-----|----------|---------|
| REST Countries | `GET /api/external/countries/:name` | Country info, flag, map, currencies, languages |
| OpenWeatherMap | `GET /api/external/weather?lat=&lon=` | Current weather data with temperature, humidity, wind |

## Feature: Clima nas Cidades

Na listagem de cidades, ao carregar a página, cada cidade busca o clima atual via `GET /api/external/weather?lat={lat}&lon={lon}` usando as coordenadas cadastradas. O resultado é exibido como um badge com ícone + temperatura.

Requires `OPENWEATHER_API_KEY` configurada no `.env`.

## Pages

| Route | Auth | Description |
|-------|------|-------------|
| `/` | No | Landing page with Entrar / Cadastrar links |
| `/login` | No (redirects if logged in) | Email + password form |
| `/register` | No (redirects if logged in) | Name + email + password + confirm form |
| `/dashboard` | Yes | Dashboard com estatísticas e links de navegação |
| `/continents` | Yes | CRUD de continentes (listagem em grid + dialog form) |
| `/countries` | Yes | CRUD de países com filtro por continente, paginação e botão Importar da REST Countries |
| `/cities` | Yes | CRUD de cidades com filtro por continente/país, paginação e exibição do clima |

## Layout

Páginas autenticadas usam o layout `(auth)` que inclui:
- **Navbar** fixa no topo com toggle da sidebar + avatar do usuário com dropdown
- **Sidebar** colapsável à esquerda com links para Continentes, Países, Cidades
- Área de conteúdo principal

## Environment

```env
DATABASE_URL="postgresql://postgres:senha@localhost:5432/crud-mundo?schema=public"
JWT_SECRET="sua-chave-secreta-aqui"
PORT=3001
FRONTEND_URL="http://localhost:3000"
```

## Commands

```bash
npm run dev          # Start all workspaces in dev mode (turbo)
npm run build        # Build all workspaces
npm run -w web dev   # Dev only the web app
npm run -w api dev   # Dev only the API
npm run -w database db:studio  # Open Prisma Studio
npm run -w database db:migrate # Run migrations
```
