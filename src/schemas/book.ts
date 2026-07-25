import { z } from "@hono/zod-openapi";
import { PaginationMetaSchema } from "./common";

// ── Book ────────────────────────────────────────────────────────────

export const BookSchema = z
  .object({
    isbn: z.string().openapi({ example: "978-0-13-468599-1" }),
    title: z.string().openapi({ example: "The Great Gatsby" }),
    subTitle: z
      .string()
      .optional()
      .openapi({ example: "A Novel of the Jazz Age" }),
    author: z.string().openapi({ example: "F. Scott Fitzgerald" }),
    publish_date: z.string().optional().openapi({ example: "2024-03-15" }),
    publisher: z.string().openapi({ example: "Penguin Random House" }),
    pages: z.number().optional().openapi({ example: 180 }),
    description: z
      .string()
      .optional()
      .openapi({ example: "A story of the fabulously wealthy Jay Gatsby..." }),
    website: z.string().optional().openapi({ example: "https://example.com" }),
    category: z.string().optional().openapi({ example: "Fiction" }),
    rating: z.number().optional().openapi({ example: 4.5 }),
    coverColor: z
      .string()
      .optional()
      .openapi({ example: "#8599FF", description: "Placeholder cover background color" }),
  })
  .openapi("Book");

export type Book = z.infer<typeof BookSchema>;

export const BookListResponseSchema = z
  .object({
    books: z.array(BookSchema),
    meta: PaginationMetaSchema,
  })
  .openapi("BookListResponse");

export const BookResponseSchema = z
  .object({
    book: BookSchema,
  })
  .openapi("BookResponse");

// ── Category ────────────────────────────────────────────────────────

export const BookCategorySchema = z
  .object({
    id: z.string().openapi({ example: "fiction" }),
    name: z.string().openapi({ example: "Fiction" }),
    bookCount: z.number().openapi({ example: 120 }),
  })
  .openapi("BookCategory");

export const BookCategoryListResponseSchema = z
  .object({
    categories: z.array(BookCategorySchema),
  })
  .openapi("BookCategoryListResponse");

// ── Featured ────────────────────────────────────────────────────────

export const FeaturedSectionSchema = z
  .object({
    title: z.string().openapi({ example: "Trending Now" }),
    books: z.array(BookSchema),
  })
  .openapi("FeaturedSection");

export const FeaturedResponseSchema = z
  .object({
    sections: z.array(FeaturedSectionSchema),
  })
  .openapi("FeaturedResponse");
