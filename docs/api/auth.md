# Auth API
`apps/api/src/routes/auth.ts`.

---

### `POST /api/auth/register`

Create a new user. No auth required.

**Request body**
```json
{
  "name": "string (min 2)",
  "email": "string (valid email)",
  "password": "string (min 6)"
}
```

**Response `201`**
```json
{
  "id": "ckl...",
  "name": "João",
  "email": "joao@email.com"
}
```

**Errors**
| Status | Body |
|--------|------|
| `400` | `{ "error": "mensagem de validação" }` |
| `409` | `{ "error": "Email já cadastrado" }` |

---

### `POST /api/auth/login`

Authenticate an existing user. No auth required.

**Request body**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response `200`**
```json
{
  "token": "jwt-token",
  "user": { "id": "...", "name": "João", "email": "joao@email.com", "role": "USER" }
}
```

**Errors**
| Status | Body |
|--------|------|
| `400` | `{ "error": "mensagem de validação" }` |
| `401` | `{ "error": "Email não cadastrado" }` (email not found) |
| `401` | `{ "error": "Email ou senha inválidos" }` (wrong password) |

---

### `GET /api/auth/me`

Get the authenticated user's profile. Requires Bearer token.

**Headers**
```
Authorization: Bearer <token>
```

**Response `200`**
```json
{
  "id": "...",
  "name": "João",
  "email": "joao@email.com",
  "role": "USER"
}
```

**Errors**
| Status | Body |
|--------|------|
| `401` | `{ "error": "Token não fornecido" }` or `{ "error": "Token inválido" }` |
| `404` | `{ "error": "Usuário não encontrado" }` |

---

## Auth

JWT token is returned on login and stored in `localStorage` under the key `"token"`. Include it in the `Authorization` header as `Bearer <token>` for protected routes.

Token secret is defined by `JWT_SECRET` in `.env` (defaults to `"dev-secret"` if not set).
