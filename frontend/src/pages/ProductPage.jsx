import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Minus, Plus } from "lucide-react";
import { useProduct, useProducts } from "../api/hooks.js";
import { useCart } from "../context/CartContext.jsx";
import ProductCard from "../components/ProductCard.jsx";
import { Button, Container, EmptyState, ErrorState, LinkButton, ProductImage, Skeleton } from "../components/ui.jsx";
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

// Up to four other pieces of the same type. Its own component, so it asks only once the product is known.
function MoreOfType({ product }) {
  const { data } = useProducts({ category: product.category.id, limit: 5 });
  const others = (data?.data || []).filter((p) => p.id !== product.id).slice(0, 4);
  if (others.length === 0) return null;
  return (
    <section aria-labelledby="more-title" className="mt-24 md:mt-32">
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id="more-title" className="text-3xl sm:text-4xl">More {product.category.name.toLowerCase()}</h2>
        <Link to={`/products?category=${product.category.id}`} className="text-sm font-semibold underline underline-offset-4">See them all</Link>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {others.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function SizeGuide() {
  return (
    <details className="group mt-10 border-y border-[var(--line)] py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between font-display font-bold [&::-webkit-details-marker]:hidden">
        Size guide
        <Plus size={18} className="transition-transform group-open:rotate-45" aria-hidden="true" />
      </summary>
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
      <Container className="grid gap-10 py-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14">
        <Skeleton className="aspect-[4/5] w-full rounded-lg" />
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
      <Container className="py-10 md:py-14">
        <EmptyState
          title="We can't find this product."
          text="It may have been removed. Everything we still make is in the shop."
          action={<LinkButton to="/products">Back to the shop</LinkButton>}
        />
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
    <Container className="py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-[var(--muted)]">
        <ol className="flex flex-wrap gap-2">
          <li><Link to="/products" className="underline-offset-4 hover:text-[var(--text)] hover:underline">Shop</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link to={`/products?category=${product.category.id}`} className="underline-offset-4 hover:text-[var(--text)] hover:underline">{product.category.name}</Link></li>
        </ol>
      </nav>
      <div className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-14">
        {/* The garment lies on the same chambray table as on the home page */}
        <div className="-mx-4 flex items-center bg-[var(--table)] px-[12%] py-10 sm:-mx-6 md:mx-0 md:rounded-xl md:py-12">
          <ProductImage
            src={product.imageUrl}
            alt={`${product.name}, ${product.color}`}
            eager
            className="lay-down mx-auto aspect-[4/5] w-full max-w-[max(16rem,calc((100svh-15rem)*0.8))] rounded-lg shadow-[0_24px_50px_-24px_rgb(22_24_29/0.5)]"
          />
        </div>

        <div className="md:sticky md:top-24 md:h-fit">
          <h1 className="text-[clamp(2.25rem,4vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">{product.name}</h1>
          <p className="mt-3 text-[var(--muted)]">{product.color}</p>
          <p className="mt-6 font-display text-2xl font-bold">{formatPrice(product.priceCents)}</p>
          {product.description && <p className="mt-6 max-w-prose">{product.description}</p>}

          <fieldset className="mt-10">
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
                    className={`h-12 min-w-14 rounded-lg border px-4 text-sm font-semibold transition-colors ${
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
              <Button className="w-full py-3.5 text-base sm:w-60" onClick={onAdd} disabled={soldOut || (Boolean(size) && room < 1)}>
                {soldOut ? "Sold out" : size && room < 1 ? "All of them are in your cart" : "Add to cart"}
              </Button>
              {sewing && (
                <svg key={sewKey} className="pointer-events-none absolute -bottom-3 left-4 right-4 w-[calc(100%-2rem)] text-[var(--accent)]" height="4" aria-hidden="true">
                  <line x1="2" y1="2" x2="98%" y2="2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="sew-anim" />
                </svg>
              )}
            </div>
          </div>

          <ul className="mt-8 space-y-1.5 text-sm text-[var(--muted)]">
            <li>Pay in cash when it arrives. Nothing to pay online.</li>
            <li>A PDF invoice comes with every order.</li>
          </ul>

          <SizeGuide />
        </div>
      </div>

      <MoreOfType product={product} />
    </Container>
  );
}
