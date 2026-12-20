import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useProductMutations, useProducts } from "../../api/hooks.js";
import { Button, EmptyState, ErrorState, PageTitle, Pagination, ProductImage, Skeleton } from "../../components/ui.jsx";
import { LOW_STOCK, formatPrice, isSoldOut, sizeLabel } from "../../lib/money.js";
import ConfirmDialog from "./ConfirmDialog.jsx";
import ProductForm from "./ProductForm.jsx";

// Low and sold-out sizes are easy to see: a thread-red outline for low, struck through for sold out.
function StockChips({ product }) {
  if (isSoldOut(product)) {
    return <span className="inline-block rounded-full bg-thread-deep px-2.5 py-0.5 text-xs font-semibold text-white">Sold out</span>;
  }
  return (
    <ul className="flex flex-wrap gap-1.5">
      {product.sizes.map((s) => (
        <li
          key={s.size}
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
            s.stock === 0
              ? "border-transparent bg-[var(--surface)] text-[var(--muted)] line-through"
              : s.stock <= LOW_STOCK
                ? "border-[var(--accent-text)] text-[var(--accent-text)]"
                : "border-transparent bg-[var(--surface)]"
          }`}
        >
          {sizeLabel(s.size)}: {s.stock}
          {s.stock === 0 && <span className="sr-only"> (sold out)</span>}
          {s.stock > 0 && s.stock <= LOW_STOCK && <span className="sr-only"> (low stock)</span>}
        </li>
      ))}
    </ul>
  );
}

export default function AdminProducts() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const search = params.get("search") || "";
  const [text, setText] = useState(search);
  const [editing, setEditing] = useState(null); // a product, or "new"
  const [deleting, setDeleting] = useState(null);
  const { remove } = useProductMutations();
  const { data, isLoading, isError, error, refetch } = useProducts({ page, limit: 10, search });

  useEffect(() => {
    if (text.trim() === search) return;
    const t = setTimeout(() => setParams(text.trim() ? { search: text.trim() } : {}), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <>
      <PageTitle
        size="sm"
        sub="Sizes in red are running low. Struck-through sizes are sold out."
        action={<Button onClick={() => setEditing("new")}><Plus size={16} aria-hidden="true" /> New product</Button>}
      >
        Products
      </PageTitle>

      <div className="relative mb-6 max-w-sm">
        <label htmlFor="admin-search" className="sr-only">Search products</label>
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
        <input id="admin-search" type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search by name" className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] py-2.5 pl-9 pr-3" />
      </div>

      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : data.data.length === 0 ? (
        <EmptyState
          title="No products found."
          text={search ? "Try a shorter search." : "Add your first product."}
          action={<Button onClick={() => setEditing("new")}>New product</Button>}
        />
      ) : (
        <>
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {data.data.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 py-4">
                <ProductImage src={p.imageUrl} alt="" className="aspect-[4/5] w-14 rounded-md" />
                <div className="min-w-40 flex-1">
                  <p className="font-display font-bold">
                    {p.name} <span className="ml-1 font-sans font-normal text-[var(--muted)]">{formatPrice(p.priceCents)}</span>
                  </p>
                  <p className="text-sm text-[var(--muted)]">{p.color}, in {p.category.name}</p>
                  <div className="mt-2"><StockChips product={p} /></div>
                </div>
                <div className="flex gap-1">
                  <Button variant="secondary" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}><Pencil size={14} aria-hidden="true" /> Edit</Button>
                  <Button variant="danger" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}><Trash2 size={14} aria-hidden="true" /></Button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination meta={data.meta} onPage={(n) => setParams({ ...(search && { search }), page: String(n) })} />
        </>
      )}

      {editing && (
        <ProductForm key={editing === "new" ? "new" : editing.id} open onClose={() => setEditing(null)} product={editing === "new" ? null : editing} />
      )}
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this product?"
        text={deleting ? `${deleting.name} (${deleting.color}) will be removed from the shop. Old orders keep their own copy.` : ""}
        loading={remove.isPending}
        error={remove.error?.message}
        onClose={() => {
          setDeleting(null);
          remove.reset();
        }}
        onConfirm={() => remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </>
  );
}
