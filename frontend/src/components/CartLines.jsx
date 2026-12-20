import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { MAX_QUANTITY } from "../lib/cart.js";
import { formatPrice, sizeLabel, sizePhrase } from "../lib/money.js";
import { ErrorState, ProductImage, Skeleton } from "./ui.jsx";

const NOTE = {
  gone: "This product isn't sold any more. Remove it to continue.",
  soldout: (l) => `Sold out in ${sizeLabel(l.size)}. Remove it to continue.`,
  low: (l) => `Only ${l.available} left in ${sizeLabel(l.size)}. Lower the quantity to continue.`,
};

export default function CartLines({ summary, compact = false }) {
  const { lines, changeQuantity, remove, setOpen } = useCart();
  const { resolved, isLoading, isError, error, refetch } = summary;

  if (isLoading) {
    return <div className="space-y-4 py-4">{lines.map((l) => <Skeleton key={l.product + l.size} className="h-24 w-full" />)}</div>;
  }
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  return (
    <ul className="divide-y divide-[var(--line)]">
      {resolved.map((l) => {
        const note = l.status === "ok" ? null : typeof NOTE[l.status] === "function" ? NOTE[l.status](l) : NOTE[l.status];
        const max = Math.min(MAX_QUANTITY, l.available || MAX_QUANTITY);
        return (
          <li key={l.key} className="flex gap-4 py-4">
            <div className="w-20 shrink-0 sm:w-24">
              {l.product ? (
                <ProductImage src={l.product.imageUrl} alt={`${l.product.name}, ${l.product.color}`} className="aspect-[4/5] w-full rounded-md" />
              ) : (
                <ProductImage alt="Removed product" className="aspect-[4/5] w-full rounded-lg" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-2">
                <div>
                  {l.product ? (
                    <Link to={`/products/${l.product.id}`} onClick={() => setOpen(false)} className="font-display font-bold hover:underline">{l.product.name}</Link>
                  ) : (
                    <span className="font-display font-bold">Product removed</span>
                  )}
                  <p className="text-sm text-[var(--muted)]">
                    {l.product ? `${l.product.color}, ${sizePhrase(l.size)}` : sizeLabel(l.size)}
                  </p>
                </div>
                {l.product && <p className="font-display font-bold">{formatPrice(l.product.priceCents * l.quantity)}</p>}
              </div>
              {note && <p role="alert" className="mt-1 text-sm text-[var(--accent-text)]">{note}</p>}
              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center rounded-full border border-[var(--line)]" role="group" aria-label={`Quantity of ${l.product?.name || "product"}`}>
                  <button className="p-2.5 disabled:opacity-40" aria-label="One less" onClick={() => changeQuantity(l.key, l.quantity - 1)}><Minus size={14} /></button>
                  <span className="w-8 text-center text-sm" aria-live="polite">{l.quantity}</span>
                  <button className="p-2.5 disabled:opacity-40" aria-label="One more" disabled={l.quantity >= max} onClick={() => changeQuantity(l.key, l.quantity + 1)}><Plus size={14} /></button>
                </div>
                <button onClick={() => remove(l.key)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]">
                  <Trash2 size={15} aria-hidden="true" /> {compact ? <span className="sr-only">Remove</span> : "Remove"}
                  {compact && <span aria-hidden="true">Remove</span>}
                </button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
