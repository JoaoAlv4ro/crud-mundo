# API Reference

Base URL: `http://localhost:3001`

## Health

### `GET /api/health`

Health check. No auth required.

**Response `200`**
```json
{ "status": "ok" }
```

## Auth

Ver `docs/api/auth.md`.

## Continents

### `GET /api/continents`

List all continents.

**Response `200`**
```json
[
  { "id": "...", "name": "América do Sul", "description": "...", "createdAt": "...", "updatedAt": "..." }
]
```

### `GET /api/continents/:id`

Get continent by ID.

**Response `200`**
```json
{ "id": "...", "name": "...", "description": "...", "_count": { "countries": 5 } }
```

### `POST /api/continents`

Create continent.

**Body:** `{ "name": string, "description": string }`

**Errors:** `400` validation, `409` name already exists

### `PUT /api/continents/:id`

Update continent. Body can be partial.

### `DELETE /api/continents/:id`

Delete continent. Fails with `409` if it has linked countries.

---

## Countries

### `GET /api/countries`

List countries. Supports query params:

| Param | Type | Description |
|-------|------|-------------|
| `continentId` | string | Filter by continent |
| `page` | number | Page number (default 1) |
| `limit` | number | Items per page (default 20, max 100) |

**Response `200`**
```json
{
  "data": [{ "id": "...", "name": "Brasil", "population": 214000000, "officialLanguage": "Português", "currency": "Real (BRL)", "continentId": "...", "continent": { "id": "...", "name": "América do Sul" } }],
  "total": 10,
  "page": 1,
  "limit": 20
}
```

### `GET /api/countries/:id`

Get country by ID. Includes `continent` and `_count.cities`.

### `POST /api/countries`

Create country.

**Body:** `{ "name": string, "population": number, "officialLanguage": string, "currency": string, "continentId": string }`

### `PUT /api/countries/:id`

Update country. Body can be partial.

### `DELETE /api/countries/:id`

Delete country. Remove também todas as cidades vinculadas (cascade).

**Response `200`**
```json
{ "success": true, "deletedCities": 3 }
```

---

## Cities

### `GET /api/cities`

List cities. Supports query params:

| Param | Type | Description |
|-------|------|-------------|
| `countryId` | string | Filter by country |
| `continentId` | string | Filter by continent (via country relation) |
| `page` | number | Page number (default 1) |
| `limit` | number | Items per page (default 20, max 100) |

### `GET /api/cities/:id`

Get city by ID. Includes `country.continent`.

### `POST /api/cities`

Create city.

**Body:** `{ "name": string, "population": number, "latitude": number, "longitude": number, "countryId": string }`

### `PUT /api/cities/:id`

Update city. Body can be partial.

### `DELETE /api/cities/:id`

Delete city.

---

## External APIs

### `GET /api/external/countries/:name`

Busca dados de um país via REST Countries API.

Usado no formulário de países para importar dados automaticamente.

**Response:** Raw data from REST Countries API.

### `GET /api/external/weather?lat={lat}&lon={lon}`

Busca clima via OpenWeatherMap.

Usado na listagem de cidades para exibir temperatura e ícone do clima.

**Requires:** `OPENWEATHER_API_KEY` in `.env`.

**Response:** Raw weather data from OpenWeatherMap (metric, pt_br).
