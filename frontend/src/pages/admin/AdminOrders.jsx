import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { useAllOrders } from "../../api/hooks.js";
import { EmptyState, ErrorState, PageTitle, Pagination, Skeleton, StatusBadge } from "../../components/ui.jsx";
import { formatDate, formatPrice } from "../../lib/money.js";

const STATUSES = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];

export default function AdminOrders() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page")) || 1;
  const search = params.get("search") || "";
  const status = params.get("status") || "";
  const [text, setText] = useState(search);
  const { data, isLoading, isError, error, refetch } = useAllOrders({ page, limit: 10, search, status });

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) (v ? next.set(k, v) : next.delete(k));
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  useEffect(() => {
    if (text.trim() === search) return;
    const t = setTimeout(() => update({ search: text.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return (
    <>
      <PageTitle size="sm" sub="Every order from every customer, newest first.">Orders</PageTitle>
      <div className="mb-6 flex flex-wrap gap-4">
        <div className="relative w-full max-w-xs">
          <label htmlFor="order-search" className="sr-only">Search by order number</label>
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]" aria-hidden="true" />
          <input id="order-search" type="search" maxLength={20} value={text} onChange={(e) => setText(e.target.value)} placeholder="Order number, like DRZ-1001" className="w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] py-2.5 pl-9 pr-3" />
        </div>
        <div>
          <label htmlFor="status-filter" className="sr-only">Filter by status</label>
          <select id="status-filter" value={status} onChange={(e) => update({ status: e.target.value })} className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </select>
        </div>
      </div>

      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
      ) : data.data.length === 0 ? (
        <EmptyState title="No orders found." text="Try another number or status." />
      ) : (
        <>
          <div className="hidden grid-cols-[110px_1fr_110px_90px_100px] gap-x-4 px-3 pb-2 text-xs font-semibold text-[var(--muted)] sm:grid" aria-hidden="true">
            <span>Order</span><span>Customer</span><span>Placed</span><span className="text-right">Total</span><span>Status</span>
          </div>
          <ul className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {data.data.map((o) => (
              <li key={o.id}>
                <Link to={`/admin/orders/${o.id}`} className="grid grid-cols-2 items-center gap-x-4 gap-y-1 px-3 py-4 hover:bg-[var(--surface)] sm:grid-cols-[110px_1fr_110px_90px_100px]">
                  <span className="font-display font-bold">{o.number}</span>
                  <span className="order-last col-span-2 min-w-0 truncate text-sm sm:order-none sm:col-span-1">
                    {o.user.name} <span className="text-[var(--muted)]">{o.user.email}</span>
                  </span>
                  <span className="text-right text-sm text-[var(--muted)] sm:text-left">{formatDate(o.createdAt)}</span>
                  <span className="font-display font-bold sm:text-right">{formatPrice(o.totalCents)}</span>
                  <span className="justify-self-end sm:justify-self-start"><StatusBadge status={o.status} /></span>
                </Link>
              </li>
            ))}
          </ul>
          <Pagination meta={data.meta} onPage={(n) => update({ page: String(n) })} />
        </>
      )}
    </>
  );
}
