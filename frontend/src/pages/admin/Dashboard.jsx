import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStats } from "../../api/hooks.js";
import { ErrorState, PageTitle, Skeleton, StatusBadge } from "../../components/ui.jsx";
import { formatPrice } from "../../lib/money.js";

// One figure in the strip at the top: a big number over a short label.
const Figure = ({ label, children }) => (
  <div className="py-5 sm:px-8 sm:first:pl-0">
    <dt className="text-sm text-[var(--muted)]">{label}</dt>
    <dd className="mt-1 font-display text-4xl font-extrabold tracking-[-0.03em]">{children}</dd>
  </div>
);

export default function Dashboard() {
  const { data, isLoading, isError, error, refetch } = useStats();

  if (isError) return <ErrorState error={error} onRetry={refetch} />;
  if (isLoading) {
    return (
      <>
        <PageTitle size="sm">Dashboard</PageTitle>
        <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-20" />)}</div>
        <Skeleton className="mt-8 h-72 w-full" />
      </>
    );
  }

  const days = data.salesByDay.map((d) => ({ ...d, label: d.date.slice(5), revenue: d.revenueCents / 100 }));
  const max = Math.max(1, ...data.topProducts.map((p) => p.sold));

  return (
    <>
      <PageTitle size="sm" sub="Cancelled orders are not counted in revenue.">Dashboard</PageTitle>
      <dl className="grid divide-y divide-[var(--line)] border-y border-[var(--line)] sm:grid-cols-[auto_auto_1fr] sm:divide-x sm:divide-y-0">
        <Figure label="Revenue">{formatPrice(data.revenueCents)}</Figure>
        <Figure label="Orders">{data.ordersCount}</Figure>
        <div className="py-5 sm:px-8">
          <dt className="text-sm text-[var(--muted)]">By status</dt>
          <dd>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {data.byStatus.map((s) => (
                <li key={s.status} className="flex items-center gap-2">
                  <StatusBadge status={s.status} /> <span className="font-display text-lg font-bold">{s.count}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>

      <section className="mt-12" aria-labelledby="sales-title">
        <h2 id="sales-title" className="mb-4 text-xl">Sales by day</h2>
        {days.length === 0 ? (
          <p className="text-[var(--muted)]">No sales yet.</p>
        ) : (
          <div className="h-72 w-full" role="img" aria-label={`Bar chart of sales for ${days.length} days`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={days} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="label" tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 12 }} axisLine={false} tickLine={false} width={48} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  cursor={{ fill: "var(--surface)" }}
                  formatter={(v) => [formatPrice(Math.round(v * 100)), "Revenue"]}
                  contentStyle={{ background: "var(--bg)", border: "1px solid var(--line)", borderRadius: 8, color: "var(--text)" }}
                />
                <Bar dataKey="revenue" fill="var(--text)" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="mt-12 max-w-2xl" aria-labelledby="top-title">
        <h2 id="top-title" className="mb-4 text-xl">Top products</h2>
        {data.topProducts.length === 0 ? (
          <p className="text-[var(--muted)]">Nothing sold yet.</p>
        ) : (
          <ol className="space-y-3">
            {data.topProducts.map((p) => (
              <li key={p.id}>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{p.name}</span>
                  <span>{p.sold} sold</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-[var(--surface)]">
                  <div className="h-2 rounded-full bg-[var(--text)]" style={{ width: `${(p.sold / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
