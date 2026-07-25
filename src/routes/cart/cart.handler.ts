import { OpenAPIHono } from "@hono/zod-openapi";
import { generateCartItem } from "../../lib/faker";
import {
    addCartItemRoute,
    clearCartRoute,
    getCartRoute,
    removeCartItemRoute,
    updateCartItemRoute,
} from "./cart.router";

const app = new OpenAPIHono();

app.openapi(getCartRoute, (c) => {
  const items = Array.from({ length: 3 }, () => generateCartItem());
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return c.json({ items, total: parseFloat(total.toFixed(2)) }, 200);
});

app.openapi(addCartItemRoute, (c) => {
  const body = c.req.valid("json");
  const item = {
    ...body,
    price: parseFloat((Math.random() * 40 + 5.99).toFixed(2)),
  };
  return c.json({ item }, 201);
});

app.openapi(updateCartItemRoute, (c) => {
  const { isbn } = c.req.valid("param");
  const { quantity } = c.req.valid("json");
  const item = {
    isbn,
    title: "Mock Book",
    author: "Mock Author",
    price: 24.99,
    quantity,
  };
  return c.json({ item }, 200);
});

app.openapi(removeCartItemRoute, (c) => {
  const { isbn } = c.req.valid("param");
  return c.json({ message: `Item with ISBN ${isbn} removed from cart` }, 200);
});

app.openapi(clearCartRoute, (c) => {
  return c.json({ message: "Cart cleared" }, 200);
});

export default app;
