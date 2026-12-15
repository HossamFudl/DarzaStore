import { Link, useParams } from "react-router-dom";
import { useOrder, useUpdateStatus } from "../../api/hooks.js";
import OrderDetail from "../../components/OrderDetail.jsx";
import OrderProgress from "../../components/OrderProgress.jsx";
import { Button, ErrorState, FormError, LinkButton, Skeleton } from "../../components/ui.jsx";
import { ALLOWED_MOVES, statusActionLabel } from "../../lib/status.js";

export default function AdminOrderPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const update = useUpdateStatus();

  if (isLoading) return <><Skeleton className="h-10 w-64" /><Skeleton className="mt-8 h-64 w-full" /></>;
  if (isError && error.status === 404) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-2xl">We can't find this order.</h1>
        <LinkButton to="/admin/orders" className="mt-6">Back to orders</LinkButton>
      </div>
    );
  }
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const moves = ALLOWED_MOVES[order.status];
  return (
    <>
      <Link to="/admin/orders" className="text-sm underline">All orders</Link>
      <h1 className="mt-2 text-3xl">Order {order.number}</h1>
      <div className="my-8 max-w-xl"><OrderProgress status={order.status} /></div>
      <OrderDetail order={order}>
        <div className="rounded-2xl border border-[var(--line)] p-5">
          <h2 className="font-display text-base">Change status</h2>
          {moves.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">This order is final. It can't change any more.</p>
          ) : (
            <div className="mt-3 grid gap-2">
              {moves.map((status) => (
                <Button
                  key={status}
                  variant={status === "CANCELLED" ? "danger" : "primary"}
                  loading={update.isPending && update.variables?.status === status}
                  disabled={update.isPending}
                  onClick={() => update.mutate({ id: order.id, status })}
                >
                  {statusActionLabel(status)}
                </Button>
              ))}
            </div>
          )}
          <div className="mt-3"><FormError>{update.error?.message}</FormError></div>
        </div>
      </OrderDetail>
    </>
  );
}
