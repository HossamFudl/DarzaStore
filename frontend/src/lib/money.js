const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

// Money is a whole number of cents. Divide by 100 only here, for display.
export const formatPrice = (cents) => usd.format((cents ?? 0) / 100);

export const sizeLabel = (size) => (size === "ONE" ? "One size" : size);
// "size M" or "one size", for use inside a sentence.
export const sizePhrase = (size) => (size === "ONE" ? "one size" : `size ${size}`);

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const LOW_STOCK = 5;
export const stockOf = (product, size) => product.sizes.find((s) => s.size === size)?.stock ?? 0;
export const totalStock = (product) => product.sizes.reduce((sum, s) => sum + s.stock, 0);
export const isSoldOut = (product) => totalStock(product) === 0;
export const isLow = (product) => !isSoldOut(product) && product.sizes.some((s) => s.stock > 0 && s.stock <= LOW_STOCK);
