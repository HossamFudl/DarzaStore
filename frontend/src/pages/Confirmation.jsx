import { useState } from "react";
import { useParams } from "react-router-dom";
import { Download } from "lucide-react";
import { useOrder } from "../api/hooks.js";
import { downloadInvoice } from "../api/client.js";
import SewnSteps from "../components/SewnSteps.jsx";
import { Button, Container, ErrorState, FormError, LinkButton, ProductImage, Skeleton } from "../components/ui.jsx";
import { formatPrice } from "../lib/money.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Confirmation() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: order, isLoading, isError, error, refetch } = useOrder(id);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (isLoading) {
    return (
      <Container className="py-14">
        <Skeleton className="h-16 w-2/3" />
        <Skeleton className="mt-6 h-6 w-1/3" />
      </Container>
    );
  }
  if (isError) return <Container className="py-10"><ErrorState error={error} onRetry={refetch} /></Container>;

  const first = (user?.name || order.shippingAddress.fullName).split(" ")[0];
  const a = order.shippingAddress;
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

  const steps = [
    { title: "Order placed", text: `We have it, and the stock is kept for you.`, done: true },
    { title: "Paid", text: "You pay the courier in cash. We mark the order as paid." },
    { title: "Shipped", text: `We pack it and send it to ${a.street}, ${a.city}.` },
  ];

  return (
    <Container className="py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">
            Thank you, {first}.
            <span className="mt-2 block text-balance text-[var(--muted)]">Order {order.number} is in.</span>
          </h1>
          <p className="mt-6 text-lg">Total {formatPrice(order.totalCents)}, paid on delivery.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={onDownload} loading={busy} className="px-6 py-3"><Download size={16} aria-hidden="true" /> Download invoice</Button>
            <LinkButton to={`/orders/${order.id}`} variant="secondary" className="px-6 py-3">View order</LinkButton>
            <LinkButton to="/products" variant="ghost" className="px-6 py-3">Keep shopping</LinkButton>
          </div>
          <div className="mt-4 max-w-md"><FormError>{problem}</FormError></div>
        </div>

        {order.items.length > 0 && (
          <ul className="flex w-fit max-w-full flex-wrap gap-3 rounded-xl bg-[var(--table)] p-5 lg:justify-self-end" aria-label="What you ordered">
            {order.items.map((i) => (
              <li key={i.product + i.size} className="w-24 sm:w-28">
                <ProductImage src={i.imageUrl} alt={`${i.name}, ${i.color}, size ${i.size}, quantity ${i.quantity}`} className="aspect-[4/5] w-full rounded-md shadow-[0_12px_24px_-14px_rgb(22_24_29/0.5)]" />
              </li>
            ))}
          </ul>
        )}
      </div>

      <section aria-labelledby="next-title" className="mt-20 border-t border-[var(--line)] pt-12 md:mt-24">
        <h2 id="next-title" className="mb-10 text-2xl sm:text-3xl">What happens next</h2>
        <SewnSteps steps={steps} />
        <p className="mt-10 text-[var(--muted)]">You can follow every step in My orders.</p>
      </section>
    </Container>
  );
}
