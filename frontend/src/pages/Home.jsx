import { Link } from "react-router-dom";
import { useCategories, useProducts } from "../api/hooks.js";
import ProductCard from "../components/ProductCard.jsx";
import SewnSteps from "../components/SewnSteps.jsx";
import { Container, ErrorState, LinkButton, ProductCardSkeleton, ProductImage } from "../components/ui.jsx";
import { formatPrice, isSoldOut } from "../lib/money.js";

// Where each garment lies on the cutting table: % of a square table. 4:5 tiles, so height = width * 1.25.
const TABLE = [
  { left: 3, top: 7, width: 46 },
  { left: 53, top: 0, width: 40 },
  { left: 29, top: 53, width: 34 },
  { left: 69, top: 57, width: 27 },
];

// One in-stock product from each category, so the table shows the range, not four T-shirts.
function onePerCategory(list) {
  const seen = new Set();
  return list.filter((p) => {
    if (isSoldOut(p) || seen.has(p.category?.id)) return false;
    seen.add(p.category?.id);
    return true;
  });
}

function CuttingTable({ products, loading }) {
  const pieces = loading ? TABLE.map(() => null) : onePerCategory(products).slice(0, TABLE.length);
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[30rem] md:max-w-[max(26rem,min(36rem,calc(100svh-11rem)))]">
      {pieces.map((p, i) => {
        const spot = TABLE[i];
        const style = { left: `${spot.left}%`, top: `${spot.top}%`, width: `${spot.width}%`, animationDelay: `${150 + i * 110}ms` };
        if (!p) return <div key={i} className="skeleton absolute aspect-[4/5] rounded-lg" style={style} aria-hidden="true" />;
        return (
          <Link
            key={p.id}
            to={`/products/${p.id}`}
            className="lay-down group absolute block rounded-lg shadow-[0_18px_40px_-18px_rgb(22_24_29/0.45)] transition-transform duration-300 hover:z-10 hover:-translate-y-1 focus-visible:z-10"
            style={{ ...style, zIndex: i === 2 ? 2 : 1 }}
          >
            <ProductImage src={p.imageUrl} alt={`${p.name}, ${p.color}`} eager={i < 2} className="aspect-[4/5] w-full rounded-lg" />
            <span className="pointer-events-none absolute bottom-2 left-2 right-2 flex justify-between gap-2 rounded-md bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true">
              <span className="truncate">{p.name}</span>
              <span>{formatPrice(p.priceCents)}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

const STEPS = [
  { title: "Choose your size", text: "Every size shows its own stock, so you know what is left before you add it." },
  { title: "Place your order", text: "Add your address and you are done. You pay in cash when it arrives." },
  { title: "Keep the invoice", text: "Each order comes with a PDF invoice you can download any time." },
  { title: "Follow it home", text: "See your order move from placed to paid to shipped on your orders page." },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="mt-28 md:mt-36">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 id="how-title" className="text-3xl sm:text-4xl">From the shop to your door</h2>
            <p className="mt-4 max-w-sm text-[var(--muted)]">No card details, no surprises. Four steps, and you can see each one.</p>
          </div>
          <SewnSteps steps={STEPS} />
        </div>
      </Container>
    </section>
  );
}

function ShopByType({ categories, products }) {
  if (!categories.length) return null;
  const first = (catId) => products.find((p) => p.category?.id === catId);
  return (
    <section aria-labelledby="types-title" className="mt-28 md:mt-36">
      <Container className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2 id="types-title" className="text-3xl sm:text-4xl lg:sticky lg:top-28">Shop by type</h2>
        </div>
        <ul className="border-t border-[var(--line)]">
          {categories.map((c) => {
            const p = first(c.id);
            return (
              <li key={c.id} className="border-b border-[var(--line)]">
                <Link to={`/products?category=${c.id}`} className="type-row group flex items-center justify-between gap-6 py-4 sm:py-5">
                  <span className="font-display text-3xl font-extrabold tracking-[-0.03em] transition-transform duration-300 group-hover:translate-x-2 sm:text-5xl">
                    {c.name}
                  </span>
                  {p && (
                    <ProductImage src={p.imageUrl} alt="" className="aspect-[4/5] w-14 shrink-0 rounded-md transition-transform duration-300 group-hover:-rotate-3 sm:w-20" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

function NameBand() {
  return (
    <section aria-labelledby="name-title" className="-mb-24 mt-28 bg-[var(--surface)] md:mt-36">
      <Container className="grid items-end gap-6 py-16 md:grid-cols-[auto_minmax(0,1fr)] md:gap-16 md:py-24">
        <p lang="ar" dir="rtl" className="font-arabic text-[7rem] leading-[0.8] sm:text-[10rem] md:text-[13rem]" aria-hidden="true">
          درزة
        </p>
        <div className="max-w-md pb-2">
          <h2 id="name-title" className="text-2xl sm:text-3xl">Darza means a stitch.</h2>
          <p className="mt-4">
            It is the Arabic word for one pass of the needle. We make a few simple things, a heavy cotton tee, a brushed hoodie,
            a canvas work jacket, rigid denim, and we try to sew each one well.
          </p>
          <p className="mt-4 text-[var(--muted)]">Made close to home, in Cairo.</p>
        </div>
      </Container>
    </section>
  );
}

export default function Home() {
  const products = useProducts({ limit: 24, sort: "newest" });
  const categories = useCategories();
  const list = products.data?.data || [];

  return (
    <>
      <section aria-labelledby="hero-title" className="relative overflow-hidden">
        <div className="absolute inset-y-0 left-[44%] right-0 hidden bg-[var(--table)] md:block" aria-hidden="true" />
        <Container className="relative grid items-center gap-10 pt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:py-14 lg:py-16">
          <div className="hero-copy">
            <h1 id="hero-title" className="text-[clamp(2.75rem,6.2vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
              Simple clothes, sewn well.
            </h1>
            <p className="mt-6 max-w-md text-lg">
              T-shirts, hoodies, a work jacket and wide-leg jeans. Made by a small brand in Cairo, for every day.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <LinkButton to="/products" className="px-7 py-3.5 text-base">Shop the collection</LinkButton>
              <a href="#new-title" className="text-sm font-semibold underline underline-offset-4">See what is new</a>
            </div>
            <p className="mt-10 max-w-xs text-sm text-[var(--muted)]">You pay in cash on delivery. Every order comes with a PDF invoice.</p>
          </div>

          {/* On phones the table is its own full-bleed band; from md up it sits on the panel behind */}
          <div className="-mx-4 bg-[var(--table)] px-4 py-8 sm:-mx-6 sm:px-6 md:mx-0 md:bg-transparent md:p-0">
            {products.isError ? (
              <div className="rounded-lg bg-[var(--bg)] px-4"><ErrorState error={products.error} onRetry={products.refetch} /></div>
            ) : (
              <CuttingTable products={list} loading={products.isLoading} />
            )}
          </div>
        </Container>
      </section>

      <section aria-labelledby="new-title" className="mt-24 scroll-mt-24 md:mt-32">
        <Container>
          <div className="mb-10 flex items-end justify-between gap-4">
            <h2 id="new-title" className="text-3xl sm:text-4xl">New in</h2>
            <Link to="/products" className="text-sm font-semibold underline underline-offset-4">{products.data?.meta?.total ? `See all ${products.data.meta.total} pieces` : "See all"}</Link>
          </div>
          {products.isError ? (
            <ErrorState error={products.error} onRetry={products.refetch} />
          ) : (
            <div className="stagger-grid grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
              {products.isLoading
                ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
                : list.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </Container>
      </section>

      <ShopByType categories={categories.data || []} products={list} />
      <HowItWorks />
      <NameBand />
    </>
  );
}
