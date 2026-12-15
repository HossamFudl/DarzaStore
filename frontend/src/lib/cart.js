// Pure cart functions. A line is { product: "<id>", size, quantity }.
export const MAX_QUANTITY = 20;

export const lineKey = (line) => `${line.product}:${line.size}`;

export function addLine(lines, { product, size, quantity }, maxStock = Infinity) {
  const cap = Math.min(MAX_QUANTITY, maxStock);
  const found = lines.find((l) => l.product === product && l.size === size);
  if (found) {
    return lines.map((l) =>
      l === found ? { ...l, quantity: Math.min(l.quantity + quantity, cap) } : l
    );
  }
  return [...lines, { product, size, quantity: Math.min(quantity, cap) }];
}

export function setQuantity(lines, key, quantity) {
  if (quantity < 1) return removeLine(lines, key);
  return lines.map((l) => (lineKey(l) === key ? { ...l, quantity: Math.min(quantity, MAX_QUANTITY) } : l));
}

export const removeLine = (lines, key) => lines.filter((l) => lineKey(l) !== key);

export const countItems = (lines) => lines.reduce((sum, l) => sum + l.quantity, 0);

// Joins the saved lines with fresh products from the API.
// status: "ok" | "gone" (product deleted) | "soldout" (size has no stock) | "low" (less stock than wanted)
export function resolveLines(lines, productsById) {
  return lines.map((line) => {
    const product = productsById[line.product];
    if (!product) return { ...line, key: lineKey(line), status: "gone", product: null, available: 0 };
    const available = product.sizes.find((s) => s.size === line.size)?.stock ?? 0;
    let status = "ok";
    if (available === 0) status = "soldout";
    else if (line.quantity > available) status = "low";
    return { ...line, key: lineKey(line), status, product, available };
  });
}

export const isOrderable = (resolved) => resolved.length > 0 && resolved.every((l) => l.status === "ok");

export const subtotalCents = (resolved) =>
  resolved.reduce((sum, l) => (l.product ? sum + l.product.priceCents * l.quantity : sum), 0);
