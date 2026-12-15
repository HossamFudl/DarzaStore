import { useState } from "react";
import { useParams } from "react-router-dom";
import { Download } from "lucide-react";
import { useOrder } from "../api/hooks.js";
import { downloadInvoice } from "../api/client.js";
import { Button, Container, ErrorState, FormError, LinkButton, Skeleton } from "../components/ui.jsx";
import { formatPrice } from "../lib/money.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Confirmation() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (isLoading) return <Container className="py-16"><Skeleton className="h-10 w-2/3" /></Container>;
  if (isError) return <Container className="py-10"><ErrorState error={error} onRetry={refetch} /></Container>;

  const first = (user?.name || order.shippingAddress.fullName).split(" ")[0];
  async function onDownload() {
    setBusy(true);
    setProblem("");
    try {
      await downloadInvoice(order);
    } catch (e) {
      setProblem(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container className="max-w-2xl py-16">
      <h1 className="text-3xl sm:text-4xl">Thank you, {first}. Order {order.number} is in.</h1>
      <p className="mt-3 text-lg">Total {formatPrice(order.totalCents)}, paid on delivery.</p>
      <div className="mt-8 rounded-2xl bg-[var(--surface)] p-6">
        <h2 className="text-lg">What happens next</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>We check your order and mark it as paid when we have the money.</li>
          <li>We pack it and send it to {order.shippingAddress.street}, {order.shippingAddress.city}.</li>
          <li>You can follow every step in My orders.</li>
        </ol>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={onDownload} loading={busy}><Download size={16} aria-hidden="true" /> Download invoice</Button>
        <LinkButton to={`/orders/${order.id}`} variant="secondary">View order</LinkButton>
        <LinkButton to="/products" variant="ghost">Keep shopping</LinkButton>
      </div>
      <div className="mt-4"><FormError>{problem}</FormError></div>
    </Container>
  );
}
