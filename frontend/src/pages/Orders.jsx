import { Link, useSearchParams } from "react-router-dom";
import { useMyOrders } from "../api/hooks.js";
import { Container, EmptyState, ErrorState, LinkButton, PageTitle, Pagination, ProductImage, Skeleton, StatusBadge } from "../components/ui.jsx";
import { formatDate, formatPrice } from "../lib/money.js";

// The first few garments of an order, overlapping like a small pile.
function ItemPile({ items }) {
  const shown = items.slice(0, 3);
  return (
    <div className="flex w-[5.5rem] shrink-0 -space-x-5" aria-hidden="true">
      {shown.map((i, k) => (
        <ProductImage key={i.product + i.size} src={i.imageUrl} alt="" className="relative aspect-[4/5] w-12 rounded-md ring-2 ring-[var(--bg)]" style={{ zIndex: shown.length - k }} />
      ))}
    </div>
  );
}

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const { data, isLoading, isError, error, refetch } = useMyOrders({ page, limit: 8 });

  return (
    <Container className="py-10 md:py-14">
      <PageTitle sub="Every order you've placed, newest first. Open one to follow it or download its invoice.">My orders</PageTitle>
      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full" />)}</div>
      ) : data.data.length === 0 ? (
        <EmptyState title="No orders yet." text="When you order something, it shows up here, with its invoice." action={<LinkButton to="/products">See the shop</LinkButton>} />
      ) : (
        <>
          <ul className="border-t border-[var(--line)]">
            {data.data.map((o) => {
              const count = o.items.reduce((s, i) => s + i.quantity, 0);
              return (
                <li key={o.id} className="border-b border-[var(--line)]">
                  <Link to={`/orders/${o.id}`} className="group flex flex-wrap items-center gap-x-6 gap-y-3 py-5">
                    <ItemPile items={o.items} />
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg font-bold underline-offset-4 group-hover:underline">{o.number}</p>
                      <p className="text-sm text-[var(--muted)]">
                        Placed {formatDate(o.createdAt)}, {count} {count === 1 ? "piece" : "pieces"}
                      </p>
                    </div>
                    <div className="flex items-center gap-5">
                      <StatusBadge status={o.status} />
                      <span className="w-20 text-right font-display font-bold">{formatPrice(o.totalCents)}</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Pagination meta={data.meta} onPage={(p) => setParams({ page: String(p) })} />
        </>
      )}
    </Container>
  );
}
