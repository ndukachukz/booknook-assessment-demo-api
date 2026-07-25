import { createRoute } from "@hono/zod-openapi";
import {
    AddCartItemRequestSchema,
    CartItemResponseSchema,
    CartSchema,
    ErrorSchema,
    IsbnParamSchema,
    MessageSchema,
    UpdateQuantityRequestSchema,
} from "../../schemas";

export const getCartRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Cart"],
  summary: "Get cart",
  description: "Returns the current cart contents with items and total price.",
  responses: {
    200: {
      content: { "application/json": { schema: CartSchema } },
      description: "Cart contents",
    },
  },
});

export const addCartItemRoute = createRoute({
  method: "post",
  path: "/items",
  tags: ["Cart"],
  summary: "Add item to cart",
  description: "Add a book to the cart with a given quantity.",
  request: {
    body: {
      content: { "application/json": { schema: AddCartItemRequestSchema } },
      required: true,
    },
  },
  responses: {
    201: {
      content: { "application/json": { schema: CartItemResponseSchema } },
      description: "Item added",
    },
    400: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Invalid request body",
    },
  },
});

export const updateCartItemRoute = createRoute({
  method: "patch",
  path: "/items/{isbn}",
  tags: ["Cart"],
  summary: "Update cart item quantity",
  description: "Update the quantity of a specific item in the cart.",
  request: {
    params: IsbnParamSchema,
    body: {
      content: { "application/json": { schema: UpdateQuantityRequestSchema } },
      required: true,
    },
  },
  responses: {
    200: {
      content: { "application/json": { schema: CartItemResponseSchema } },
      description: "Item updated",
    },
    400: {
      content: { "application/json": { schema: ErrorSchema } },
      description: "Invalid request body",
    },
  },
});

export const removeCartItemRoute = createRoute({
  method: "delete",
  path: "/items/{isbn}",
  tags: ["Cart"],
  summary: "Remove item from cart",
  description: "Remove a specific item from the cart by ISBN.",
  request: { params: IsbnParamSchema },
  responses: {
    200: {
      content: { "application/json": { schema: MessageSchema } },
      description: "Item removed",
    },
  },
});

export const clearCartRoute = createRoute({
  method: "delete",
  path: "/",
  tags: ["Cart"],
  summary: "Clear cart",
  description: "Remove all items from the cart.",
  responses: {
    200: {
      content: { "application/json": { schema: MessageSchema } },
      description: "Cart cleared",
    },
  },
});
