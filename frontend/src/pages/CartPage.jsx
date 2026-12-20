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
  const count = lines.reduce((s, l) => s + l.quantity, 0);

  if (lines.length === 0) {
    return (
      <Container className="py-10 md:py-14">
        <PageTitle>Your cart</PageTitle>
        <EmptyState
          title="Your cart is empty."
          text="Start with the T-shirts: heavy cotton, a loose cut, and sewn to last."
          action={<LinkButton to="/products">See the shop</LinkButton>}
        />
      </Container>
    );
  }
  return (
    <Container className="py-10 md:py-14">
      <PageTitle sub={`${count} ${count === 1 ? "piece" : "pieces"}. Prices and stock are checked again at checkout.`}>Your cart</PageTitle>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
        <div className="border-t border-[var(--line)]">
          <CartLines summary={summary} />
        </div>
        <aside className="h-fit rounded-xl bg-[var(--surface)] p-6 lg:sticky lg:top-24" aria-labelledby="summary-title">
          <h2 id="summary-title" className="text-xl">Summary</h2>
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPrice(summary.subtotal)}</dd></div>
            <div className="flex justify-between"><dt>Payment</dt><dd>Cash on delivery</dd></div>
          </dl>
          <p className="mt-5 flex justify-between border-t border-[var(--line)] pt-5 font-display text-xl font-bold">
            <span>Total</span>
            <span>{formatPrice(summary.subtotal)}</span>
          </p>
          <Button className="mt-6 w-full py-3.5 text-base" disabled={!summary.ready} onClick={() => navigate("/checkout")}>Go to checkout</Button>
          {summary.data && !summary.ready && <p className="mt-3 text-sm text-[var(--accent-text)]">Fix the items marked in your cart to continue.</p>}
          <Link to="/products" className="mt-5 block text-center text-sm font-semibold underline underline-offset-4">Keep shopping</Link>
        </aside>
      </div>
    </Container>
  );
}
