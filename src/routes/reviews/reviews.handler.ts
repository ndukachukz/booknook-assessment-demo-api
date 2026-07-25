import { OpenAPIHono } from "@hono/zod-openapi";
import { generateReviewStats, generateReviews } from "../../lib/faker";
import { paginate } from "../../lib/pagination";
import { addReviewRoute, listReviewsRoute } from "./reviews.router";

const app = new OpenAPIHono();

app.openapi(listReviewsRoute, (c) => {
  const { isbn } = c.req.valid("param");
  const { cursor, limit } = c.req.valid("query");

  const allReviews = generateReviews(isbn, 25);
  const stats = generateReviewStats();
  const result = paginate(allReviews, cursor, limit);

  return c.json({ reviews: result.data, stats, meta: result.meta }, 200);
});

app.openapi(addReviewRoute, (c) => {
  const { isbn } = c.req.valid("param");
  const body = c.req.valid("json");

  const review = {
    id: `rev_${crypto.randomUUID().slice(0, 8)}`,
    isbn,
    userId: "usr_current",
    userName: "You",
    ...body,
    createdAt: new Date().toISOString(),
  };

  return c.json({ review }, 201);
});

export default app;
