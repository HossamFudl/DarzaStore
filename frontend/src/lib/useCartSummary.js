import { useCart } from "../context/CartContext.jsx";
import { useCartProducts } from "../api/hooks.js";
import { isOrderable, resolveLines, subtotalCents } from "./cart.js";

// The cart lines joined with fresh products from the API.
export function useCartSummary() {
  const { lines } = useCart();
  const query = useCartProducts(lines.map((l) => l.product));
  const resolved = query.data ? resolveLines(lines, query.data) : [];
  return {
    ...query,
    resolved,
    subtotal: subtotalCents(resolved),
    ready: Boolean(query.data) && isOrderable(resolved),
  };
}
