import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { useCategories, useProducts } from "../api/hooks.js";
import ProductCard from "../components/ProductCard.jsx";
import { Button, Container, EmptyState, ErrorState, Pagination, ProductCardSkeleton, PageTitle } from "../components/ui.jsx";
import { sizeLabel } from "../lib/money.js";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "ONE"];
const SORTS = [
  ["newest", "Newest"],
  ["price", "Price: low to high"],
  ["-price", "Price: high to low"],
  ["name", "Name"],
];
const on = "border-[var(--text)] bg-[var(--text)] text-[var(--bg)]";
const off = "border-[var(--line)] hover:border-[var(--text)]";
// Types are pills; sizes are the same squares as on the product page.
const chip = (active) => `rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${active ? on : off}`;
const sizeBox = (active, wide) => `${wide ? "px-3" : "w-12"} h-11 rounded-lg border text-sm font-semibold transition-colors ${active ? on : off}`;

export default function Products() {
  const [params, setParams] = useSearchParams();
  const get = (k, d = "") => params.get(k) || d;
  const query = {
    page: Number(get("page", 1)) || 1,
    limit: 12,
    search: get("search"),
    category: get("category"),
    size: get("size"),
    sort: get("sort", "newest"),
  };

  // Everything lives in the URL, so refresh, back and shared links keep it.
  const update = (changes, keepPage = false) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) (v ? next.set(k, v) : next.delete(k));
    if (!keepPage) next.delete("page");
    setParams(next);
  };

  // The search box is debounced: the URL changes 350ms after the last key.
  const [text, setText] = useState(query.search);
  const [seen, setSeen] = useState(query.search);
  if (seen !== query.search) {
    setSeen(query.search); // the URL changed (back button, clear filters): update the box
    setText(query.search);
  }
  useEffect(() => {
    if (text.trim() === query.search) return;
    const t = setTimeout(() => update({ search: text.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const { data, isLoading, isError, error, refetch, isPlaceholderData } = useProducts(query);
  const categories = useCategories();
  const [showFilters, setShowFilters] = useState(false);
  const filtered = query.search || query.category || query.size;
  const category = (categories.data || []).find((c) => c.id === query.category);
  const total = data?.meta?.total;

  return (
    <Container className="py-10 md:py-14">
      <PageTitle
        sub={
          total === undefined
            ? "Simple clothes, sewn well."
            : `${total} ${total === 1 ? "piece" : "pieces"}${query.size ? ` in ${sizeLabel(query.size)}` : ""}${query.search ? ` matching "${query.search}"` : ""}.`
        }
      >
        {category ? category.name : "Everything"}
      </PageTitle>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-12">
        <aside className="space-y-7 lg:sticky lg:top-24 lg:h-fit" aria-label="Filters">
          <div role="search">
            <label htmlFor="search" className="mb-1.5 block text-sm font-medium">Search</label>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
              <input
                id="search"
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Hoodie, jeans..."
                className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] py-2.5 pl-9 pr-3"
              />
            </div>
          </div>

          <button type="button" className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold lg:hidden" aria-expanded={showFilters} aria-controls="more-filters" onClick={() => setShowFilters((v) => !v)}>
            <SlidersHorizontal size={16} aria-hidden="true" /> {showFilters ? "Hide filters" : "Filters and sorting"}
          </button>

          <div id="more-filters" className={`space-y-6 ${showFilters ? "block" : "hidden"} lg:block`}>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Type</legend>
            <div className="flex flex-wrap gap-2">
              <button className={chip(!query.category)} aria-pressed={!query.category} onClick={() => update({ category: "" })}>All</button>
              {(categories.data || []).map((c) => (
                <button key={c.id} className={chip(query.category === c.id)} aria-pressed={query.category === c.id} onClick={() => update({ category: c.id })}>
                  {c.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Size in stock</legend>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button key={s} className={sizeBox(query.size === s, s === "ONE")} aria-pressed={query.size === s} onClick={() => update({ size: query.size === s ? "" : s })}>
                  {sizeLabel(s)}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="sort" className="mb-1.5 block text-sm font-medium">Sort by</label>
            <select
              id="sort"
              value={query.sort}
              onChange={(e) => update({ sort: e.target.value === "newest" ? "" : e.target.value })}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5"
            >
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </div>

          {filtered && (
            <Button variant="ghost" onClick={() => setParams({})}>
              <X size={14} aria-hidden="true" /> Clear filters
            </Button>
          )}
          </div>
        </aside>

        <section aria-live="polite" aria-busy={isLoading || isPlaceholderData}>
          {isError ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : isLoading ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : data.data.length === 0 ? (
            <EmptyState
              title="Nothing matches."
              text="Try another size, another type or a shorter search."
              action={<Button variant="secondary" onClick={() => setParams({})}>Clear filters</Button>}
            />
          ) : (
            <>
              <div className={`grid grid-cols-2 gap-x-4 gap-y-10 transition-opacity sm:gap-x-6 xl:grid-cols-3 ${isPlaceholderData ? "opacity-60" : ""}`}>
                {data.data.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
              <Pagination
                meta={data.meta}
                onPage={(page) => {
                  update({ page: String(page) }, true);
                  window.scrollTo({ top: 0 });
                }}
              />
            </>
          )}
        </section>
      </div>
    </Container>
  );
}
