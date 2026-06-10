# Banco de Dados

**ORM:** Prisma 6 + PostgreSQL

## Modelos

### User

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `String` (cuid) | PK |
| `name` | `String` | Nome do usuário |
| `email` | `String` (unique) | Email de login |
| `password` | `String` | Hash bcrypt |
| `role` | `Role` (enum) | `ADMIN` ou `USER` |

### Continent

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `String` (cuid) | PK |
| `name` | `String` (unique) | Nome do continente |
| `description` | `String` | Descrição |

### Country

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `String` (cuid) | PK |
| `name` | `String` (unique) | Nome do país |
| `population` | `Int` | População |
| `officialLanguage` | `String` | Idioma oficial |
| `currency` | `String` | Moeda |
| `flag` | `String?` | URL da bandeira (flagcdn.com ou REST Countries) |
| `continentId` | `String` | FK → Continent |

### City

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | `String` (cuid) | PK |
| `name` | `String` | Nome da cidade |
| `population` | `Int` | População |
| `latitude` | `Float` | Latitude (-90 a 90) |
| `longitude` | `Float` | Longitude (-180 a 180) |
| `countryId` | `String` | FK → Country |

Unique: `@@unique([name, countryId])`

## Relacionamentos

```
User (avulso)

Continent (1) ──── (N) Country (1) ──── (N) City
```

- Excluir um **país** remove em cascata todas as suas **cidades**
- Excluir um **continente** é bloqueado se houver países vinculados

## Seed

O seed (`packages/database/src/seed.ts`) é idempotente:

- Cria admin (`admin@email.com` / `123456`) se não existir
- Cria 7 continentes se não existirem
- Cria 22 países com bandeiras (flagcdn.com) se não existirem
- Atualiza bandeiras de países existentes que ainda não tenham

## Migrations

```bash
npm run -w @repo/database db:migrate   # Criar + aplicar migrations
npm run -w @repo/database db:push      # Sincronizar schema (dev)
npm run -w @repo/database db:seed      # Popular banco
npm run -w @repo/database db:studio    # Prisma Studio
npm run db:setup                       # migrate + seed
```
