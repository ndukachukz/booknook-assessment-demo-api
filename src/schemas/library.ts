import { z } from "@hono/zod-openapi";
import { BookSchema } from "./book";
import { PaginationMetaSchema } from "./common";

// ── Reading Status ──────────────────────────────────────────────────

export const ReadingStatusSchema = z
  .enum(["want_to_read", "reading", "read"])
  .openapi({ example: "reading", description: "Reading status" });

export type ReadingStatus = z.infer<typeof ReadingStatusSchema>;

// ── Library Book ────────────────────────────────────────────────────

export const LibraryBookSchema = z
  .object({
    book: BookSchema,
    status: ReadingStatusSchema,
    progress: z
      .number()
      .min(0)
      .max(100)
      .openapi({ example: 45, description: "Reading progress percentage" }),
    startedAt: z
      .string()
      .optional()
      .openapi({ example: "2024-06-01T10:00:00Z" }),
    finishedAt: z
      .string()
      .nullable()
      .optional()
      .openapi({ example: null }),
    addedAt: z.string().openapi({ example: "2024-05-15T08:30:00Z" }),
  })
  .openapi("LibraryBook");

export type LibraryBook = z.infer<typeof LibraryBookSchema>;

// ── List Response ───────────────────────────────────────────────────

export const LibraryBookListResponseSchema = z
  .object({
    books: z.array(LibraryBookSchema),
    meta: PaginationMetaSchema,
  })
  .openapi("LibraryBookListResponse");

// ── Requests / Responses ────────────────────────────────────────────

export const AddLibraryBookRequestSchema = z
  .object({
    isbn: z.string().openapi({ example: "978-0-13-468599-1" }),
    status: ReadingStatusSchema.default("want_to_read"),
  })
  .openapi("AddLibraryBookRequest");

export const UpdateReadingStatusRequestSchema = z
  .object({
    status: ReadingStatusSchema,
    progress: z.number().int().min(0).max(100).optional().openapi({ example: 75 }),
  })
  .openapi("UpdateReadingStatusRequest");

export const LibraryBookResponseSchema = z
  .object({
    libraryBook: LibraryBookSchema,
  })
  .openapi("LibraryBookResponse");
