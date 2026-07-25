import { createRoute } from "@hono/zod-openapi";
import {
    ErrorSchema,
    UpdateProfileRequestSchema,
    UserProfileResponseSchema,
    UserStatsResponseSchema,
} from "../../schemas";

export const getProfileRoute = createRoute({
  method: "get",
  path: "/me",
  tags: ["Users"],
  summary: "Get current user profile",
  description: "Returns the authenticated user's profile.",
  responses: {
    200: {
      content: { "application/json": { schema: UserProfileResponseSchema } },
      description: "User profile",
    },
  },
});

export const updateProfileRoute = createRoute({
  method: "patch",
  path: "/me",
  tags: ["Users"],
  summary: "Update user profile",
  description: "Update the authenticated user's name, bio, or avatar.",
  request: {
    body: {
      content: { "application/json": { schema: UpdateProfileRequestSchema } },
      required: true,
    },
  },
  responses: {
    200: {
      content: { "application/json": { schema: UserProfileResponseSchema } },
      description: "Updated profile",
    },
    400: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Invalid request",
    },
  },
});

export const getStatsRoute = createRoute({
  method: "get",
  path: "/me/stats",
  tags: ["Users"],
  summary: "Get reading stats",
  description:
    "Returns the user's reading statistics: books read, pages, streak, etc.",
  responses: {
    200: {
      content: { "application/json": { schema: UserStatsResponseSchema } },
      description: "Reading statistics",
    },
  },
});
