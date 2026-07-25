import { z } from "@hono/zod-openapi";

// ── Error / Message ────────────────────────────────────────────────

export const ErrorSchema = z
  .object({
    error: z.string().openapi({ example: "Not found" }),
  })
  .openapi("Error");

export const MessageSchema = z
  .object({
    message: z.string().openapi({ example: "Operation successful" }),
  })
  .openapi("Message");

// ── Pagination ──────────────────────────────────────────────────────

export const PaginationMetaSchema = z
  .object({
    total: z.number().openapi({ example: 50 }),
    limit: z.number().openapi({ example: 10 }),
    nextCursor: z.string().nullable().openapi({ example: "MTA=" }),
    prevCursor: z.string().nullable().openapi({ example: null }),
  })
  .openapi("PaginationMeta");

// ── Reusable Query / Param Schemas ──────────────────────────────────

export const CursorQuerySchema = z.object({
  cursor: z.string().optional().openapi({
    example: "MTA=",
    description: "Opaque cursor for the next/previous page",
  }),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .openapi({ example: 10 }),
});

export const SearchQuerySchema = CursorQuerySchema.extend({
  q: z.string().optional().openapi({ example: "fiction", description: "Search query" }),
});

export const SearchWithCategoryQuerySchema = SearchQuerySchema.extend({
  category: z
    .string()
    .optional()
    .openapi({ example: "fiction", description: "Filter by category" }),
});

export const IsbnParamSchema = z.object({
  isbn: z.string().openapi({ example: "978-0-13-468599-1" }),
});
