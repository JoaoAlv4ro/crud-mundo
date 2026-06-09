# crud-mundo

Full-stack CRUD monorepo — Next.js + Express + Prisma.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 16, React 19, Tailwind CSS v4 |
| Backend | Express 5, TypeScript (ESM) |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT + bcryptjs |
| UI | Radix primitives + lucide-react + Sonner |
| Monorepo | Turborepo + npm workspaces |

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
```

### 3. Banco de dados

```bash
npm run db:setup
```

Cria as tabelas e popula com um admin padrão:

- Email: `admin@email.com`
- Senha: `123456`

### 4. Rodar

```bash
npm run dev
```

- **Frontend**: http://localhost:3000
- **API**: http://localhost:3001

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia tudo (turbo) |
| `npm run build` | Build de produção |
| `npm run db:setup` | Migrate + seed |
| `npm run -w @repo/database db:studio` | Prisma Studio |
| `npm run -w web dev` | Só o frontend |
| `npm run -w api dev` | Só a API |