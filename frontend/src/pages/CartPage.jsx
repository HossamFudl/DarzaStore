import { Link, useNavigate } from "react-router-dom";
import CartLines from "../components/CartLines.jsx";
import { Button, Container, EmptyState, LinkButton, PageTitle } from "../components/ui.jsx";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../lib/money.js";
import { useCartSummary } from "../lib/useCartSummary.js";

export default function CartPage() {
  const { lines } = useCart();
  const summary = useCartSummary();
  const navigate = useNavigate();

  if (lines.length === 0) {
    return (
      <Container className="py-10">
        <EmptyState title="Your cart is empty." text="Start with the T-shirts." action={<LinkButton to="/products">See the shop</LinkButton>} />
      </Container>
    );
  }
  return (
    <Container className="py-10">
      <PageTitle>Your cart</PageTitle>
      <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
        <CartLines summary={summary} />
        <aside className="h-fit rounded-2xl bg-[var(--surface)] p-6">
          <h2 className="text-lg">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(summary.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Payment</dt><dd>On delivery</dd></div>
          </dl>
          <p className="mt-4 flex justify-between border-t border-[var(--line)] pt-4 font-display text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(summary.subtotal)}</span>
          </p>
          <Button className="mt-6 w-full" disabled={!summary.ready} onClick={() => navigate("/checkout")}>Go to checkout</Button>
          {summary.data && !summary.ready && <p className="mt-3 text-sm text-[var(--accent-text)]">Fix the items marked on the left to continue.</p>}
          <Link to="/products" className="mt-4 block text-center text-sm underline">Keep shopping</Link>
        </aside>
      </div>
    </Container>
  );
}
