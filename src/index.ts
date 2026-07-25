import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import books from "./routes/books/books.handler";
import cart from "./routes/cart/cart.handler";
import library from "./routes/library/library.handler";
import reviews from "./routes/reviews/reviews.handler";
import users from "./routes/users/users.handler";

const app = new OpenAPIHono().basePath("/api");

// ── Middleware ───────────────────────────────────────────────────────

app.use("*", logger());
app.use("*", cors());

// ── Auto-Generated OpenAPI Spec ─────────────────────────────────────

app.doc("/openapi.json", (c) => ({
  openapi: "3.1.0",
  info: {
    title: "BookNook API",
    description:
      "Mock book store API with faker-generated data. Provides paginated book listings, search, cart, library, user profiles, and reviews.",
    version: "1.0.0",
  },
  servers: [
    {
      url: new URL(c.req.url).origin,
      description: c.req.url.includes("localhost")
        ? "Local development"
        : "Production",
    },
  ],
}));

// ── Routes ──────────────────────────────────────────────────────────

app.route("/books", books);
app.route("/books", reviews); // /books/{isbn}/reviews
app.route("/cart", cart);
app.route("/library", library);
app.route("/users", users);

// ── API Docs (Scalar UI) ───────────────────────────────────────────

app.get(
  "/docs",
  Scalar({
    url: "/api/openapi.json",
    pageTitle: "BookNook API — Docs",
  }),
);

// ── Health / Info ───────────────────────────────────────────────────

const infoRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["General"],
  summary: "API information",
  description: "Returns API name, version, and available endpoint paths.",
  responses: {
    200: {
      content: {
        "application/json": {
          schema: z
            .object({
              name: z.string().openapi({ example: "BookNook API" }),
              version: z.string().openapi({ example: "1.0.0" }),
              openapi: z.string().openapi({ example: "/api/openapi.json" }),
            })
            .openapi("ApiInfo"),
        },
      },
      description: "API info",
    },
  },
});

app.openapi(infoRoute, (c) => {
  return c.json(
    { name: "BookNook API", version: "1.0.0", openapi: "/api/openapi.json" },
    200,
  );
});

// ── Error Handling ──────────────────────────────────────────────────

app.onError((err, c) => {
  console.error("Unhandled error:", err);
  return c.json({ error: "Internal server error" }, 500);
});

app.notFound((c) => {
  return c.json({ error: "Not found" }, 404);
});

export default app;
