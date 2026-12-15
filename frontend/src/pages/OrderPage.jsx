import { Link, useParams } from "react-router-dom";
import { useOrder } from "../api/hooks.js";
import OrderDetail from "../components/OrderDetail.jsx";
import OrderProgress from "../components/OrderProgress.jsx";
import { Container, ErrorState, LinkButton, Skeleton } from "../components/ui.jsx";

export default function OrderPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);

  if (isLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-8 h-64 w-full" />
      </Container>
    );
  }
  if (isError && error.status === 404) {
    return (
      <Container className="py-10">
        <div className="py-16 text-center">
          <h1 className="text-2xl">We can't find this order.</h1>
          <LinkButton to="/orders" className="mt-6">Back to my orders</LinkButton>
        </div>
      </Container>
    );
  }
  if (isError) return <Container className="py-10"><ErrorState error={error} onRetry={refetch} /></Container>;

  return (
    <Container className="py-10">
      <Link to="/orders" className="text-sm underline">All orders</Link>
      <h1 className="mt-2 text-3xl">Order {order.number}</h1>
      <div className="my-8 max-w-xl"><OrderProgress status={order.status} /></div>
      <OrderDetail order={order} />
    </Container>
  );
}
