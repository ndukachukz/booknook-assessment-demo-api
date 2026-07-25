import { OpenAPIHono } from "@hono/zod-openapi";
import type { Book } from "../../schemas";
import {
  generateBooks,
  generateCategories,
  generateFeaturedSections,
  getOrCreateBook,
} from "../../lib/faker";
import { paginate } from "../../lib/pagination";
import {
  getBookByIsbnRoute,
  getCategoriesRoute,
  getFeaturedRoute,
  listBooksRoute,
  searchBooksRoute,
} from "./books.router";

const TOTAL_BOOKS = 50;

const app = new OpenAPIHono();

function filterBooks(
  allBooks: Book[],
  q?: string,
  category?: string,
): Book[] {
  if (!q && !category) return allBooks;

  const query = q?.toLowerCase() || "";
  return allBooks.filter(
    (book) =>
      (!query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.publisher.toLowerCase().includes(query) ||
        book.isbn.includes(query) ||
        (book.category?.toLowerCase().includes(query) ?? false)) &&
      (!category || book.category?.toLowerCase() === category.toLowerCase()),
  );
}

app.openapi(listBooksRoute, (c) => {
  const { cursor, limit, q, category } = c.req.valid("query");
  const allBooks = filterBooks(generateBooks(TOTAL_BOOKS), q, category);
  const result = paginate(allBooks, cursor, limit);
  return c.json({ books: result.data, meta: result.meta }, 200);
});

app.openapi(searchBooksRoute, (c) => {
  const { cursor, limit, q, category } = c.req.valid("query");
  const allBooks = filterBooks(generateBooks(TOTAL_BOOKS), q, category);
  const result = paginate(allBooks, cursor, limit);
  return c.json({ books: result.data, meta: result.meta }, 200);
});

app.openapi(getCategoriesRoute, (c) => {
  const categories = generateCategories();
  return c.json({ categories }, 200);
});

app.openapi(getFeaturedRoute, (c) => {
  const sections = generateFeaturedSections();
  return c.json({ sections }, 200);
});

app.openapi(getBookByIsbnRoute, (c) => {
  const { isbn } = c.req.valid("param");
  const book = getOrCreateBook(isbn);
  return c.json({ book }, 200);
});

export default app;
