import { Link, useSearchParams } from "react-router-dom";
import { useMyOrders } from "../api/hooks.js";
import { Container, EmptyState, ErrorState, LinkButton, PageTitle, Pagination, Skeleton, StatusBadge } from "../components/ui.jsx";
import { formatDate, formatPrice } from "../lib/money.js";

export default function Orders() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const { data, isLoading, isError, error, refetch } = useMyOrders({ page, limit: 8 });

  return (
    <Container className="py-10">
      <PageTitle>My orders</PageTitle>
      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 w-full" />)}</div>
      ) : data.data.length === 0 ? (
        <EmptyState title="No orders yet." text="When you order something, it shows up here." action={<LinkButton to="/products">See the shop</LinkButton>} />
      ) : (
        <>
          <ul className="space-y-3">
            {data.data.map((o) => (
              <li key={o.id}>
                <Link to={`/orders/${o.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] p-4 hover:bg-[var(--surface)]">
                  <div>
                    <p className="font-display font-bold">{o.number}</p>
                    <p className="text-sm text-[var(--muted)]">{formatDate(o.createdAt)} · {o.items.reduce((s, i) => s + i.quantity, 0)} items</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <StatusBadge status={o.status} />
                    <span className="font-display font-bold">{formatPrice(o.totalCents)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination meta={data.meta} onPage={(p) => setParams({ page: String(p) })} />
        </>
      )}
    </Container>
  );
}
