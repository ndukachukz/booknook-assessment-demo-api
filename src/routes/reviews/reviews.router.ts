import { createRoute, z } from "@hono/zod-openapi";
import {
    AddReviewRequestSchema,
    CursorQuerySchema,
    ReviewListResponseSchema,
    ReviewResponseSchema,
} from "../../schemas";

// ── Params ──────────────────────────────────────────────────────────

const IsbnInPathSchema = z.object({
  isbn: z
    .string()
    .openapi({
      example: "978-0-13-468599-1",
      param: { name: "isbn", in: "path" },
    }),
});

// ── Routes ──────────────────────────────────────────────────────────

export const listReviewsRoute = createRoute({
  method: "get",
  path: "/{isbn}/reviews",
  tags: ["Reviews"],
  summary: "List reviews for a book",
  description:
    "Returns paginated reviews and aggregate stats for a given book.",
  request: {
    params: IsbnInPathSchema,
    query: CursorQuerySchema,
  },
  responses: {
    200: {
      content: { "application/json": { schema: ReviewListResponseSchema } },
      description: "Paginated reviews with stats",
    },
  },
});

export const addReviewRoute = createRoute({
  method: "post",
  path: "/{isbn}/reviews",
  tags: ["Reviews"],
  summary: "Add a review",
  description: "Submit a review for a book.",
  request: {
    params: IsbnInPathSchema,
    body: {
      content: { "application/json": { schema: AddReviewRequestSchema } },
      required: true,
    },
  },
  responses: {
    201: {
      content: { "application/json": { schema: ReviewResponseSchema } },
      description: "Review created",
    },
    400: {
      description: "Invalid request",
    },
  },
});
