import { createRoute } from "@hono/zod-openapi";
import {
    BookCategoryListResponseSchema,
    BookListResponseSchema,
    BookResponseSchema,
    ErrorSchema,
    FeaturedResponseSchema,
    IsbnParamSchema,
    SearchWithCategoryQuerySchema,
} from "../../schemas";

// ── Static paths first, parameterized last (Hono match order) ──────

export const listBooksRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Books"],
  summary: "List books",
  description:
    "Returns a paginated list of books. Can optionally filter by search query (q) and category. Use cursor-based pagination to page through results.",
  request: { query: SearchWithCategoryQuerySchema },
  responses: {
    200: {
      content: { "application/json": { schema: BookListResponseSchema } },
      description: "Paginated book list",
    },
  },
});

export const searchBooksRoute = createRoute({
  method: "get",
  path: "/search",
  tags: ["Books"],
  summary: "Search books",
  description:
    "Search books by title, author, publisher, category, or ISBN. Returns paginated results.",
  request: { query: SearchWithCategoryQuerySchema },
  responses: {
    200: {
      content: { "application/json": { schema: BookListResponseSchema } },
      description: "Paginated search results",
    },
  },
});

export const getCategoriesRoute = createRoute({
  method: "get",
  path: "/categories",
  tags: ["Books"],
  summary: "List book categories",
  description: "Returns all available book categories with their book counts.",
  responses: {
    200: {
      content: {
        "application/json": { schema: BookCategoryListResponseSchema },
      },
      description: "List of categories",
    },
  },
});

export const getFeaturedRoute = createRoute({
  method: "get",
  path: "/featured",
  tags: ["Books"],
  summary: "Get featured books",
  description:
    "Returns curated sections of featured books (e.g. Trending, New Releases, Staff Picks).",
  responses: {
    200: {
      content: { "application/json": { schema: FeaturedResponseSchema } },
      description: "Featured book sections",
    },
  },
});

export const getBookByIsbnRoute = createRoute({
  method: "get",
  path: "/{isbn}",
  tags: ["Books"],
  summary: "Get book by ISBN",
  description: "Retrieve a single book by its ISBN.",
  request: { params: IsbnParamSchema },
  responses: {
    200: {
      content: { "application/json": { schema: BookResponseSchema } },
      description: "Book found",
    },
    404: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Book not found",
    },
  },
});
