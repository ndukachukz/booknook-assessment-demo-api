import { OpenAPIHono } from "@hono/zod-openapi";
import { paginate } from "../../lib/pagination";
import {
  addLibraryBook,
  getLibraryBook,
  listLibraryBooks,
  removeLibraryBook,
  updateLibraryBook,
} from "../../lib/library-store";
import {
  addLibraryBookRoute,
  listLibraryRoute,
  removeLibraryBookRoute,
  updateLibraryBookRoute,
} from "./library.router";

const app = new OpenAPIHono();

app.openapi(listLibraryRoute, (c) => {
  const { cursor, limit, status, q } = c.req.valid("query");
  const books = listLibraryBooks({ status, q });
  const result = paginate(books, cursor, limit);
  return c.json({ books: result.data, meta: result.meta }, 200);
});

app.openapi(addLibraryBookRoute, (c) => {
  const { isbn, status } = c.req.valid("json");
  const libraryBook = addLibraryBook(isbn, status);
  return c.json({ libraryBook }, 201);
});

app.openapi(updateLibraryBookRoute, (c) => {
  const { isbn } = c.req.valid("param");
  const { status, progress } = c.req.valid("json");

  const libraryBook = updateLibraryBook(isbn, status, progress);
  if (!libraryBook) {
    return c.json({ error: `Book ${isbn} not found in library` }, 404);
  }

  return c.json({ libraryBook }, 200);
});

app.openapi(removeLibraryBookRoute, (c) => {
  const { isbn } = c.req.valid("param");

  if (!getLibraryBook(isbn)) {
    return c.json({ error: `Book ${isbn} not found in library` }, 404);
  }

  removeLibraryBook(isbn);
  return c.json({ message: `Book ${isbn} removed from library` }, 200);
});

export default app;
