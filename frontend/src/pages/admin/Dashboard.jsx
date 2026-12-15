import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStats } from "../../api/hooks.js";
import { ErrorState, PageTitle, Skeleton, StatusBadge } from "../../components/ui.jsx";
import { formatPrice } from "../../lib/money.js";

const Tile = ({ label, value }) => (
  <div className="rounded-2xl bg-[var(--surface)] p-5">
    <p className="text-sm text-[var(--muted)]">{label}</p>
    <p className="mt-1 font-display text-3xl font-bold">{value}</p>
  </div>
);

export default function Dashboard() {
  const { data, isLoading, isError, error, refetch } = useStats();

  if (isError) return <ErrorState error={error} onRetry={refetch} />;
  if (isLoading) {
    return (
      <>
        <PageTitle>Dashboard</PageTitle>
        <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />)}</div>
        <Skeleton className="mt-8 h-72 w-full" />
      </>
    );
  }

  const days = data.salesByDay.map((d) => ({ ...d, label: d.date.slice(5), revenue: d.revenueCents / 100 }));
  const max = Math.max(1, ...data.topProducts.map((p) => p.sold));

  return (
    <>
      <PageTitle sub="Cancelled orders are not counted in revenue.">Dashboard</PageTitle>
      <div className="grid gap-4 sm:grid-cols-3">
        <Tile label="Revenue" value={formatPrice(data.revenueCents)} />
        <Tile label="Orders" value={data.ordersCount} />
        <div className="rounded-2xl bg-[var(--surface)] p-5">
          <p className="text-sm text-[var(--muted)]">By status</p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {data.byStatus.map((s) => (
              <li key={s.status} className="flex items-center gap-2">
                <StatusBadge status={s.status} /> <span className="font-display font-bold">{s.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="sales-title">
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
                <Bar dataKey="revenue" fill="var(--accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="mt-10" aria-labelledby="top-title">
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
                  <div className="h-2 rounded-full bg-[var(--accent)]" style={{ width: `${(p.sold / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
