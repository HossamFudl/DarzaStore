import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { addLine, countItems, removeLine, setQuantity } from "../lib/cart.js";

const CartContext = createContext(null);
const KEY = "darza-cart";

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!Array.isArray(raw)) return [];
    // keep only what we expect: product id, size and quantity
    return raw
      .filter((l) => typeof l?.product === "string" && typeof l?.size === "string" && Number.isInteger(l?.quantity) && l.quantity > 0)
      .map((l) => ({ product: l.product, size: l.size, quantity: l.quantity }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);
  const [open, setOpen] = useState(false);
  const [sewKey, setSewKey] = useState(0); // changes on every add, to replay the stitch animation

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(lines)), [lines]);

  const add = useCallback((item, maxStock) => {
    setLines((l) => addLine(l, item, maxStock));
    setSewKey((k) => k + 1);
  }, []);
  const changeQuantity = useCallback((key, q) => setLines((l) => setQuantity(l, key, q)), []);
  const remove = useCallback((key) => setLines((l) => removeLine(l, key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ lines, count: countItems(lines), add, changeQuantity, remove, clear, open, setOpen, sewKey }),
    [lines, add, changeQuantity, remove, clear, open, sewKey]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
