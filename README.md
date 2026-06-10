# crud-mundo

Aplicação web full-stack para gerenciamento de dados geográficos (continentes, países e cidades).

## Vídeo de Demonstração
[![Vídeo Demo](https://img.youtube.com/vi/J42hbUBuZek/0.jpg)](https://youtu.be/J42hbUBuZek)

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 16, React 19, Tailwind CSS v4 |
| Backend | Express 5, TypeScript (ESM) |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + bcryptjs |
| APIs externas | REST Countries, OpenWeatherMap |
| UI | Radix primitives + lucide-react + Sonner |
| Monorepo | Turborepo + npm workspaces |

## Funcionalidades

- Autenticação (register, login, JWT)
- CRUD de **Continentes** (nome, descrição)
- CRUD de **Países** (nome, população, idioma, moeda) com **importação automática via REST Countries**
- CRUD de **Cidades** (nome, população, latitude, longitude) com **exibição do clima via OpenWeatherMap**
- Filtros por continente/país com paginação
- Dashboard com estatísticas

## Setup

### Pré-requisitos

- Node.js >= 18
- PostgreSQL rodando
- npm 11+

### 1. Clone e instale

```bash
git clone <url>
cd crud-mundo
npm install
```

### 2. Configure o .env

```env
DATABASE_URL="postgresql://postgres:senha@localhost:5432/crud-mundo?schema=public"
JWT_SECRET="sua-chave-secreta-aqui"
PORT=3001
FRONTEND_URL="http://localhost:3000"
OPENWEATHER_API_KEY="sua-chave-aqui"
```

OBS: `OPENWEATHER_API_KEY` é opcional — se não configurada, o clima apenas não será exibido.

### 3. Banco de dados

```bash
npm run db:setup
```

Isso cria as tabelas e popula com:
- **Admin:** `admin@email.com` / `123456`
- **7 continentes** (América do Sul, América do Norte, Europa, Ásia, África, Oceania, Antártida)
- **22 países** (Brasil, Argentina, EUA, Japão, França, etc.)

### 4. Rodar

```bash
npm run dev
```

- **Frontend:** http://localhost:3000
- **API:** http://localhost:3001

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia tudo (turbo) |
| `npm run build` | Build de produção |
| `npm run db:setup` | Migrate + seed |
| `npm run -w database f` | Só migrate |
| `npm run -w web dev` | Só o frontend |
| `npm run -w api dev` | Só a API |

## Estrutura

```
apps/
├── api/          # Express REST API
├── web/          # Next.js App Router
packages/
├── database/     # Prisma schema + migrations
├── shared/       # Zod schemas compartilhados
├── ui/           # Componentes React (Button, Input, Card, Dialog, Select)
docs/
├── api/          # Documentação da API
├── components.md # Componentes UI
└── architecture.md
```
