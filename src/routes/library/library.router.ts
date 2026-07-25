import { createRoute, z } from "@hono/zod-openapi";
import {
    AddLibraryBookRequestSchema,
    CursorQuerySchema,
    ErrorSchema,
    IsbnParamSchema,
    LibraryBookListResponseSchema,
    LibraryBookResponseSchema,
    MessageSchema,
    ReadingStatusSchema,
    UpdateReadingStatusRequestSchema,
} from "../../schemas";

export const listLibraryRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Library"],
  summary: "List library books",
  description:
    "Returns only books the user has saved. Empty until books are added via POST. Supports cursor pagination, status filter, and text search.",
  request: {
    query: CursorQuerySchema.extend({
      status: ReadingStatusSchema.optional().openapi({
        description: "Filter by reading status",
      }),
      q: z.string().optional().openapi({
        example: "gatsby",
        description: "Search saved books by title, author, publisher, ISBN, or category",
      }),
    }),
  },
  responses: {
    200: {
      content: {
        "application/json": { schema: LibraryBookListResponseSchema },
      },
      description: "Paginated library books (saved items only)",
    },
  },
});

export const addLibraryBookRoute = createRoute({
  method: "post",
  path: "/books",
  tags: ["Library"],
  summary: "Add book to library",
  description: "Add a book to the user's reading list.",
  request: {
    body: {
      content: { "application/json": { schema: AddLibraryBookRequestSchema } },
      required: true,
    },
  },
  responses: {
    201: {
      content: { "application/json": { schema: LibraryBookResponseSchema } },
      description: "Book added to library",
    },
    400: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Invalid request",
    },
  },
});

export const updateLibraryBookRoute = createRoute({
  method: "patch",
  path: "/books/{isbn}",
  tags: ["Library"],
  summary: "Update reading status",
  description:
    "Update the reading status and/or progress of a book in the library.",
  request: {
    params: IsbnParamSchema,
    body: {
      content: {
        "application/json": { schema: UpdateReadingStatusRequestSchema },
      },
      required: true,
    },
  },
  responses: {
    200: {
      content: { "application/json": { schema: LibraryBookResponseSchema } },
      description: "Library book updated",
    },
    404: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Book not found in library",
    },
  },
});

export const removeLibraryBookRoute = createRoute({
  method: "delete",
  path: "/books/{isbn}",
  tags: ["Library"],
  summary: "Remove book from library",
  description: "Remove a book from the user's reading list.",
  request: { params: IsbnParamSchema },
  responses: {
    200: {
      content: { "application/json": { schema: MessageSchema } },
      description: "Book removed",
    },
    404: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Book not found in library",
    },
  },
});
