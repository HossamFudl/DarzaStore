import { useParams } from "react-router-dom";
import { useOrder } from "../api/hooks.js";
import OrderDetail from "../components/OrderDetail.jsx";
import OrderHeader from "../components/OrderHeader.jsx";
import { Container, EmptyState, ErrorState, LinkButton, Skeleton } from "../components/ui.jsx";

export default function OrderPage() {
  const { id } = useParams();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);

  if (isLoading) {
    return (
      <Container className="py-10 md:py-14">
        <Skeleton className="h-14 w-72" />
        <Skeleton className="mt-10 h-64 w-full" />
      </Container>
    );
  }
  if (isError && error.status === 404) {
    return (
      <Container className="py-10 md:py-14">
        <EmptyState
          title="We can't find this order."
          text="It may belong to another account. Your own orders are all in My orders."
          action={<LinkButton to="/orders">Back to my orders</LinkButton>}
        />
      </Container>
    );
  }
  if (isError) return <Container className="py-10"><ErrorState error={error} onRetry={refetch} /></Container>;

  return (
    <Container className="py-10 md:py-14">
      <OrderHeader order={order} backTo="/orders" backLabel="My orders" />
      <OrderDetail order={order} />
    </Container>
  );
}
