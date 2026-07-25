import { z } from "@hono/zod-openapi";

// ── User ────────────────────────────────────────────────────────────

export const UserSchema = z
  .object({
    id: z.string().openapi({ example: "usr_abc123" }),
    name: z.string().openapi({ example: "Jane Doe" }),
    email: z.string().email().openapi({ example: "jane@example.com" }),
    avatar: z.string().url().optional().openapi({ example: "https://i.pravatar.cc/150" }),
    bio: z.string().optional().openapi({ example: "Avid reader and coffee enthusiast." }),
    joinedAt: z.string().openapi({ example: "2024-01-15T00:00:00Z" }),
  })
  .openapi("User");

export type User = z.infer<typeof UserSchema>;

// ── Profile Response ────────────────────────────────────────────────

export const UserProfileResponseSchema = z
  .object({
    user: UserSchema,
  })
  .openapi("UserProfileResponse");

// ── Update Profile ──────────────────────────────────────────────────

export const UpdateProfileRequestSchema = z
  .object({
    name: z.string().min(1).optional().openapi({ example: "Jane Smith" }),
    bio: z.string().max(500).optional().openapi({ example: "Updated bio." }),
    avatar: z.string().url().optional().openapi({ example: "https://i.pravatar.cc/150" }),
  })
  .openapi("UpdateProfileRequest");

// ── Reading Stats ───────────────────────────────────────────────────

export const UserStatsSchema = z
  .object({
    totalBooks: z.number().openapi({ example: 42 }),
    booksRead: z.number().openapi({ example: 28 }),
    booksReading: z.number().openapi({ example: 3 }),
    booksWantToRead: z.number().openapi({ example: 11 }),
    totalPagesRead: z.number().openapi({ example: 9450 }),
    averageRating: z.number().openapi({ example: 4.2 }),
    reviewsWritten: z.number().openapi({ example: 15 }),
    readingStreak: z
      .number()
      .openapi({ example: 7, description: "Consecutive days with reading activity" }),
  })
  .openapi("UserStats");

export const UserStatsResponseSchema = z
  .object({
    stats: UserStatsSchema,
  })
  .openapi("UserStatsResponse");
