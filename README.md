# BookNook API

Mock book store API built with [Hono](https://hono.dev) on [Cloudflare Workers](https://developers.cloudflare.com/workers/). Generates realistic book data with [Faker.js](https://fakerjs.dev) and auto-documents itself via [`@hono/zod-openapi`](https://github.com/honojs/middleware/tree/main/packages/zod-openapi).

## Quick Start

```bash
bun install
bun run dev        # → http://localhost:8788
```

## Scripts

| Command                | Description                         |
| ---------------------- | ----------------------------------- |
| `bun run dev`          | Start local dev server (Wrangler)   |
| `bun run deploy`       | Deploy to Cloudflare Workers        |
| `bun run cf-typegen`   | Generate `CloudflareBindings` types |
| `bun run docs:preview` | Preview Scalar docs (port 7970)     |
| `bun run docs:check`   | Validate `scalar.config.json`       |

## Architecture

```
src/
├── index.ts                          # App entry — middleware, routers, /openapi.json
├── schemas/                          # Zod schemas (single source of truth)
│   ├── index.ts                      # Barrel re-export
│   ├── common.ts                     # Error, Message, Pagination, query/param schemas
│   ├── book.ts                       # Book, Category, Featured schemas
│   ├── cart.ts                       # Cart, CartItem schemas
│   ├── library.ts                    # LibraryBook, ReadingStatus schemas
│   ├── user.ts                       # User, UserStats schemas
│   └── review.ts                     # Review, ReviewStats schemas
├── routes/                           # One folder per domain
│   ├── books/
│   │   ├── books.router.ts           # Route definitions (createRoute)
│   │   └── books.handler.ts          # Route implementations (app.openapi)
│   ├── cart/
│   │   ├── cart.router.ts
│   │   └── cart.handler.ts
│   ├── library/
│   │   ├── library.router.ts
│   │   └── library.handler.ts
│   ├── users/
│   │   ├── users.router.ts
│   │   └── users.handler.ts
│   └── reviews/
│       ├── reviews.router.ts
│       └── reviews.handler.ts
├── lib/
│   ├── faker.ts                      # Faker generators for all domains
│   └── pagination.ts                 # Cursor-based pagination utility
└── types.ts                          # Generic TypeScript types
```

### Principles

- **Separation of Concerns** — Route definitions (`*.router.ts`) are pure contracts. Route implementations (`*.handler.ts`) contain only business logic. Schemas (`schemas/`) own the data shapes. No cross-layer leaks.
- **DRY** — Shared schemas (`Error`, `Message`, `PaginationMeta`, `CursorQuery`, `IsbnParam`) are defined once in `schemas/common.ts` and reused across all routes.
- **Type Safety** — Every request/response is validated by Zod at runtime and typed at compile time via `z.infer`. The OpenAPI spec is generated from the same schemas — one source of truth.
- **Convention over Configuration** — Every domain follows the same `router + handler` pattern. Adding a new domain = create a folder, write the router, write the handler, mount in `index.ts`.

## API Endpoints

Base URL: `http://localhost:8788/api`

### Books

| Method | Path                                    | Description                                                         |
| ------ | --------------------------------------- | ------------------------------------------------------------------- |
| `GET`  | `/books?cursor&limit`                   | Paginated book list (50 faker books)                                |
| `GET`  | `/books/search?q&category&cursor&limit` | Search by title, author, publisher, ISBN + optional category filter |
| `GET`  | `/books/categories`                     | All book categories with book counts                                |
| `GET`  | `/books/featured`                       | Curated sections (Trending, New Releases, Staff Picks)              |
| `GET`  | `/books/{isbn}`                         | Single book by ISBN                                                 |

### Books — Reviews

| Method | Path                                 | Description                                |
| ------ | ------------------------------------ | ------------------------------------------ |
| `GET`  | `/books/{isbn}/reviews?cursor&limit` | Paginated reviews + aggregate rating stats |
| `POST` | `/books/{isbn}/reviews`              | Submit a review                            |

### Cart

| Method   | Path                 | Description           |
| -------- | -------------------- | --------------------- |
| `GET`    | `/cart`              | Cart contents + total |
| `POST`   | `/cart/items`        | Add item to cart      |
| `PATCH`  | `/cart/items/{isbn}` | Update item quantity  |
| `DELETE` | `/cart/items/{isbn}` | Remove item from cart |
| `DELETE` | `/cart`              | Clear entire cart     |

### Library

| Method   | Path                           | Description                                                     |
| -------- | ------------------------------ | --------------------------------------------------------------- |
| `GET`    | `/library?q&status&cursor&limit` | Saved reading list only (empty until POST). Search + status filter + cursor pagination |
| `POST`   | `/library/books`                 | Add book to library (persists in-memory for the Worker isolate)                         |
| `PATCH`  | `/library/books/{isbn}`        | Update reading status / progress                                |
| `DELETE` | `/library/books/{isbn}`        | Remove from library                                             |

### Users

| Method  | Path              | Description                                     |
| ------- | ----------------- | ----------------------------------------------- |
| `GET`   | `/users/me`       | Current user profile                            |
| `PATCH` | `/users/me`       | Update name, bio, or avatar                     |
| `GET`   | `/users/me/stats` | Reading stats (books read, pages, streak, etc.) |

### General

| Method | Path                | Description                     |
| ------ | ------------------- | ------------------------------- |
| `GET`  | `/api`              | API info + endpoint map         |
| `GET`  | `/api/openapi.json` | Auto-generated OpenAPI 3.1 spec |

## Cursor-Based Pagination

All list endpoints support cursor-based pagination:

```bash
# First page
curl http://localhost:8788/api/books?limit=10

# Next page (use nextCursor from previous response)
curl "http://localhost:8788/api/books?cursor=MTA%3D&limit=10"

# Previous page
curl "http://localhost:8788/api/books?cursor=LTEz&limit=10"
```

Response shape:

```json
{
  "books": [...],
  "meta": {
    "total": 50,
    "limit": 10,
    "nextCursor": "MTA=",
    "prevCursor": null
  }
}
```

Cursors are base64-encoded offsets — opaque to clients, safe to evolve server-side.

## API Documentation

The OpenAPI 3.1 spec is auto-generated from the Zod schemas at runtime:

```
GET /api/openapi.json
```

The browsable Scalar docs UI is served directly from the app — no separate process needed:

```
GET /api/docs
```

For standalone preview (e.g. CI), use the Scalar CLI:

```bash
bun run docs:preview   # → http://localhost:7970
```

## Tech Stack

| Layer           | Technology                   |
| --------------- | ---------------------------- |
| Runtime         | Cloudflare Workers           |
| Framework       | Hono + OpenAPIHono           |
| Validation      | Zod v4 + `@hono/zod-openapi` |
| Mock Data       | `@faker-js/faker`            |
| Documentation   | Scalar Docs                  |
| Language        | TypeScript (strict)          |
| Package Manager | Bun                          |

## Adding a New Domain

1. Create `src/schemas/[name].ts` — define Zod schemas with `.openapi()`
2. Export from `src/schemas/index.ts`
3. Create `src/routes/[name]/[name].router.ts` — define routes with `createRoute()`
4. Create `src/routes/[name]/[name].handler.ts` — implement with `app.openapi()`
5. Mount in `src/index.ts` — `app.route("/[name]", [name])`

```ts
// 1. Schema
export const ItemSchema = z.object({
  id: z.string().openapi({ example: "abc" }),
  name: z.string().openapi({ example: "Widget" }),
}).openapi("Item");

// 2. Router
export const listItemsRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Items"],
  responses: { 200: { content: { "application/json": { schema: ItemListSchema } } } },
});

// 3. Handler
app.openapi(listItemsRoute, (c) => {
  return c.json({ items: [...] }, 200);
});
```
