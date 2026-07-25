import { OpenAPIHono } from "@hono/zod-openapi";
import { generateUser } from "../../lib/faker";
import { getLibraryStats } from "../../lib/library-store";
import type { User } from "../../schemas";
import {
  getProfileRoute,
  getStatsRoute,
  updateProfileRoute,
} from "./users.router";

const app = new OpenAPIHono();

/** Stable mock profile for the session (avoids regenerating identity each request). */
let currentUser: User | null = null;

function getOrCreateUser(): User {
  if (!currentUser) {
    currentUser = generateUser();
  }
  return currentUser;
}

app.openapi(getProfileRoute, (c) => {
  return c.json({ user: getOrCreateUser() }, 200);
});

app.openapi(updateProfileRoute, (c) => {
  const body = c.req.valid("json");
  const base = getOrCreateUser();
  currentUser = { ...base, ...body };
  return c.json({ user: currentUser }, 200);
});

app.openapi(getStatsRoute, (c) => {
  // Stats reflect the in-memory library so profile stays consistent with saves.
  const stats = getLibraryStats();
  return c.json({ stats }, 200);
});

export default app;
