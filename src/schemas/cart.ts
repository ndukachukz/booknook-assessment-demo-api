import { z } from "@hono/zod-openapi";

// ── Cart Item ───────────────────────────────────────────────────────

export const CartItemSchema = z
  .object({
    isbn: z.string().openapi({ example: "978-0-13-468599-1" }),
    title: z.string().openapi({ example: "The Great Gatsby" }),
    author: z.string().openapi({ example: "F. Scott Fitzgerald" }),
    price: z.number().openapi({ example: 24.99 }),
    quantity: z.number().int().min(1).max(10).openapi({ example: 1 }),
  })
  .openapi("CartItem");

export type CartItem = z.infer<typeof CartItemSchema>;

// ── Cart ────────────────────────────────────────────────────────────

export const CartSchema = z
  .object({
    items: z.array(CartItemSchema),
    total: z.number().openapi({ example: 74.97 }),
  })
  .openapi("Cart");

// ── Requests / Responses ────────────────────────────────────────────

export const AddCartItemRequestSchema = z
  .object({
    isbn: z.string().openapi({ example: "978-0-13-468599-1" }),
    title: z.string().openapi({ example: "The Great Gatsby" }),
    author: z.string().openapi({ example: "F. Scott Fitzgerald" }),
    quantity: z
      .number()
      .int()
      .min(1)
      .max(10)
      .default(1)
      .openapi({ example: 1 }),
  })
  .openapi("AddCartItemRequest");

export const UpdateQuantityRequestSchema = z
  .object({
    quantity: z.number().int().min(1).max(10).openapi({ example: 2 }),
  })
  .openapi("UpdateQuantityRequest");

export const CartItemResponseSchema = z
  .object({
    item: CartItemSchema,
  })
  .openapi("CartItemResponse");
