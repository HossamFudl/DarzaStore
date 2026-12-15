import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useCategories, useProducts } from "../api/hooks.js";
import ProductCard from "../components/ProductCard.jsx";
import { Container, ErrorState, LinkButton, ProductCardSkeleton, ProductImage } from "../components/ui.jsx";
import { formatPrice, isSoldOut } from "../lib/money.js";

export default function Home() {
  const products = useProducts({ limit: 8, sort: "newest" });
  const categories = useCategories();
  const list = products.data?.data || [];
  const hero = list.find((p) => !isSoldOut(p)) || list[0]; // never lead with a sold-out product

  return (
    <>
      <section className="bg-[var(--soft)]">
        <Container className="grid items-center gap-8 py-10 md:grid-cols-2 md:py-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[var(--accent-text)]">Made close to home</p>
            <h1 className="mt-3 text-4xl sm:text-5xl lg:text-6xl">Simple clothes, sewn well.</h1>
            <p className="mt-4 max-w-md text-lg">T-shirts, hoodies, a jacket and a pair of jeans. Made by a local brand for every day.</p>
            <div className="mt-8">
              <LinkButton to="/products">
                Shop everything <ArrowRight size={16} aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
          {hero ? (
            <Link to={`/products/${hero.id}`} className="group block w-full max-w-[16rem] justify-self-center sm:max-w-sm md:justify-self-end">
              <ProductImage src={hero.imageUrl} alt={`${hero.name}, ${hero.color}`} className="aspect-[4/5] w-full rounded-2xl shadow-lg" />
              <p className="mt-3 flex justify-between font-display font-bold group-hover:underline">
                <span>{hero.name}</span>
                <span>{formatPrice(hero.priceCents)}</span>
              </p>
            </Link>
          ) : (
            <div className="skeleton aspect-[4/5] w-full max-w-sm justify-self-end rounded-2xl" aria-hidden="true" />
          )}
        </Container>
      </section>

      <Container className="mt-16">
        <h2 className="text-2xl">Shop by type</h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {(categories.data || []).map((c) => (
            <li key={c.id}>
              <Link to={`/products?category=${c.id}`} className="inline-block rounded-full border border-[var(--line)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--surface)]">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Container className="mt-16">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl">New in</h2>
          <Link to="/products" className="text-sm font-semibold underline">See all</Link>
        </div>
        {products.isError ? (
          <ErrorState error={products.error} onRetry={products.refetch} />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {products.isLoading
              ? Array.from({ length: 4 }, (_, i) => <ProductCardSkeleton key={i} />)
              : list.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </Container>

      {list.length > 4 && (
        <Container className="mt-16">
          <h2 className="mb-6 text-2xl">More to wear</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {list.slice(4, 8).map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </Container>
      )}
    </>
  );
}
