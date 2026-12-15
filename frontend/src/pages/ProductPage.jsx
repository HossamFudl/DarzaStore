import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { useProduct } from "../api/hooks.js";
import { useCart } from "../context/CartContext.jsx";
import { Button, Container, ErrorState, LinkButton, ProductImage, Skeleton } from "../components/ui.jsx";
import { LOW_STOCK, formatPrice, isSoldOut, sizeLabel, stockOf } from "../lib/money.js";
import { MAX_QUANTITY } from "../lib/cart.js";

const SIZE_GUIDE = [
  ["XS", "46", "64"],
  ["S", "49", "67"],
  ["M", "52", "70"],
  ["L", "55", "73"],
  ["XL", "58", "76"],
  ["XXL", "61", "79"],
];

function SizeGuide() {
  return (
    <details className="mt-8 rounded-xl border border-[var(--line)] p-4">
      <summary className="cursor-pointer font-semibold">Size guide</summary>
      <p className="mt-3 text-sm text-[var(--muted)]">Example measurements of a flat garment, in cm. Real sizes can differ a little.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)]">
              <th scope="col" className="py-2 pr-4">Size</th>
              <th scope="col" className="py-2 pr-4">Chest (cm)</th>
              <th scope="col" className="py-2">Length (cm)</th>
            </tr>
          </thead>
          <tbody>
            {SIZE_GUIDE.map(([s, c, l]) => (
              <tr key={s} className="border-b border-[var(--line)] last:border-0">
                <th scope="row" className="py-2 pr-4 font-medium">{s}</th>
                <td className="py-2 pr-4">{c}</td>
                <td className="py-2">{l}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

// A new key for each product resets the size and quantity.
export default function ProductPage() {
  const { id } = useParams();
  return <ProductView key={id} id={id} />;
}

function ProductView({ id }) {
  const { data: product, isLoading, isError, error, refetch } = useProduct(id);
  const { add, setOpen, lines, sewKey } = useCart();
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [askSize, setAskSize] = useState(false);
  const [sewing, setSewing] = useState(false);

  // The stitch "sews" the item in, then the cart drawer opens.
  useEffect(() => {
    if (!sewing) return;
    const t = setTimeout(() => {
      setSewing(false);
      setOpen(true);
    }, 900);
    return () => clearTimeout(t);
  }, [sewing, setOpen]);

  if (isLoading) {
    return (
      <Container className="grid gap-10 py-10 md:grid-cols-2">
        <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
        <div className="space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-24 w-full" />
        </div>
      </Container>
    );
  }
  if (isError && error.status === 404) {
    return (
      <Container className="py-10">
        <div className="py-16 text-center">
          <h1 className="text-2xl">We can't find this product.</h1>
          <p className="mt-2 text-[var(--muted)]">It may have been removed.</p>
          <LinkButton to="/products" className="mt-6">Back to the shop</LinkButton>
        </div>
      </Container>
    );
  }
  if (isError) return <Container className="py-10"><ErrorState error={error} onRetry={refetch} /></Container>;

  const soldOut = isSoldOut(product);
  const stock = size ? stockOf(product, size) : null;
  const inCart = lines.find((l) => l.product === product.id && l.size === size)?.quantity || 0;
  const room = stock === null ? MAX_QUANTITY : Math.max(0, Math.min(MAX_QUANTITY, stock) - inCart);

  function onAdd() {
    if (!size) {
      setAskSize(true);
      return;
    }
    if (room < 1) return;
    add({ product: product.id, size, quantity: Math.min(quantity, room) }, stock);
    setQuantity(1);
    setSewing(true);
  }

  return (
    <Container className="py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[var(--muted)]">
        <Link to="/products" className="hover:underline">Shop</Link> /{" "}
        <Link to={`/products?category=${product.category.id}`} className="hover:underline">{product.category.name}</Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <ProductImage src={product.imageUrl} alt={`${product.name}, ${product.color}`} className="aspect-[4/5] w-full rounded-2xl" />

        <div>
          <h1 className="text-3xl sm:text-4xl">{product.name}</h1>
          <p className="mt-1 text-[var(--muted)]">{product.color}</p>
          <p className="mt-4 font-display text-2xl font-bold">{formatPrice(product.priceCents)}</p>
          {product.description && <p className="mt-4 max-w-prose">{product.description}</p>}

          <fieldset className="mt-8">
            <legend className="mb-2 text-sm font-semibold">Size</legend>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const out = s.stock === 0;
                const on = size === s.size;
                return (
                  <button
                    key={s.size}
                    type="button"
                    disabled={out}
                    aria-pressed={on}
                    aria-label={out ? `${sizeLabel(s.size)}, sold out` : sizeLabel(s.size)}
                    onClick={() => {
                      setSize(s.size);
                      setAskSize(false);
                      setQuantity(1);
                    }}
                    className={`min-w-14 rounded-lg border px-4 py-3 text-sm font-semibold ${
                      out
                        ? "cursor-not-allowed border-dashed border-[var(--line)] text-[var(--muted)] line-through"
                        : on
                          ? "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]"
                          : "border-[var(--line)] hover:border-[var(--text)]"
                    }`}
                  >
                    {sizeLabel(s.size)}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 min-h-6 text-sm" aria-live="polite">
              {soldOut && <span className="font-semibold">Sold out for now. Every size is gone.</span>}
              {askSize && !size && <span className="text-[var(--accent-text)]">Choose a size first.</span>}
              {size && stock > 0 && stock <= LOW_STOCK && <span className="font-semibold">Only {stock} left in {sizeLabel(size)}</span>}
              {size && stock > LOW_STOCK && <span className="text-[var(--muted)]">In stock in {sizeLabel(size)}</span>}
            </p>
          </fieldset>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-[var(--line)]" role="group" aria-label="Quantity">
              <button className="p-3 disabled:opacity-40" aria-label="One less" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)}>
                <Minus size={16} />
              </button>
              <span className="w-10 text-center" aria-live="polite">{quantity}</span>
              <button className="p-3 disabled:opacity-40" aria-label="One more" disabled={quantity >= Math.max(1, room)} onClick={() => setQuantity((q) => q + 1)}>
                <Plus size={16} />
              </button>
            </div>
            <div className="relative flex-1 sm:flex-none">
              <Button className="w-full sm:w-56" onClick={onAdd} disabled={soldOut || (Boolean(size) && room < 1)}>
                {soldOut ? "Sold out" : size && room < 1 ? "All of them are in your cart" : "Add to cart"}
              </Button>
              {sewing && (
                <svg key={sewKey} className="pointer-events-none absolute -bottom-3 left-4 right-4 w-[calc(100%-2rem)] text-[var(--accent)]" height="4" aria-hidden="true">
                  <line x1="2" y1="2" x2="98%" y2="2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="sew-anim" />
                </svg>
              )}
            </div>
          </div>

          <SizeGuide />
        </div>
      </div>
    </Container>
  );
}
