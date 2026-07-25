import { z } from "@hono/zod-openapi";
import { PaginationMetaSchema } from "./common";

// ── Review ──────────────────────────────────────────────────────────

export const ReviewSchema = z
  .object({
    id: z.string().openapi({ example: "rev_xyz789" }),
    isbn: z.string().openapi({ example: "978-0-13-468599-1" }),
    userId: z.string().openapi({ example: "usr_abc123" }),
    userName: z.string().openapi({ example: "Jane Doe" }),
    rating: z.number().int().min(1).max(5).openapi({ example: 4 }),
    title: z.string().openapi({ example: "A gripping read" }),
    body: z.string().openapi({ example: "Couldn't put it down. Highly recommended." }),
    createdAt: z.string().openapi({ example: "2024-06-20T14:30:00Z" }),
  })
  .openapi("Review");

export type Review = z.infer<typeof ReviewSchema>;

// ── Review Stats ────────────────────────────────────────────────────

export const ReviewStatsSchema = z
  .object({
    averageRating: z.number().openapi({ example: 4.3 }),
    totalReviews: z.number().openapi({ example: 128 }),
    distribution: z
      .object({
        "1": z.number().openapi({ example: 5 }),
        "2": z.number().openapi({ example: 8 }),
        "3": z.number().openapi({ example: 22 }),
        "4": z.number().openapi({ example: 45 }),
        "5": z.number().openapi({ example: 48 }),
      })
      .openapi("RatingDistribution"),
  })
  .openapi("ReviewStats");

// ── List Response ───────────────────────────────────────────────────

export const ReviewListResponseSchema = z
  .object({
    reviews: z.array(ReviewSchema),
    stats: ReviewStatsSchema,
    meta: PaginationMetaSchema,
  })
  .openapi("ReviewListResponse");

// ── Request / Response ──────────────────────────────────────────────

export const AddReviewRequestSchema = z
  .object({
    rating: z.number().int().min(1).max(5).openapi({ example: 4 }),
    title: z.string().min(1).max(200).openapi({ example: "A gripping read" }),
    body: z.string().min(1).max(2000).openapi({ example: "Couldn't put it down." }),
  })
  .openapi("AddReviewRequest");

export const ReviewResponseSchema = z
  .object({
    review: ReviewSchema,
  })
  .openapi("ReviewResponse");
