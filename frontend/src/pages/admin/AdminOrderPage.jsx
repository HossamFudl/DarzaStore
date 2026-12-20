import { useParams } from "react-router-dom";
import { useOrder, useUpdateStatus } from "../../api/hooks.js";
import OrderDetail from "../../components/OrderDetail.jsx";
import OrderHeader from "../../components/OrderHeader.jsx";
import { Button, EmptyState, ErrorState, FormError, LinkButton, Skeleton } from "../../components/ui.jsx";
import { ALLOWED_MOVES, statusActionLabel } from "../../lib/status.js";

export default function AdminOrderPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const update = useUpdateStatus();

  if (isLoading) return <><Skeleton className="h-14 w-72" /><Skeleton className="mt-10 h-64 w-full" /></>;
  if (isError && error.status === 404) {
    return (
      <EmptyState
        title="We can't find this order."
        text="Check the number. Search for it in the orders list."
        action={<LinkButton to="/admin/orders">Back to orders</LinkButton>}
      />
    );
  }
  if (isError) return <ErrorState error={error} onRetry={refetch} />;

  const moves = ALLOWED_MOVES[order.status];
  return (
    <>
      <OrderHeader order={order} backTo="/admin/orders" backLabel="All orders" />
      <OrderDetail order={order}>
        <div className="rounded-xl border border-[var(--line)] p-6">
          <h2 className="font-display text-base">Change status</h2>
          {moves.length === 0 ? (
            <p className="mt-2 text-sm text-[var(--muted)]">This order is final. It can't change any more.</p>
          ) : (
            <div className="mt-4 grid gap-2">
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
