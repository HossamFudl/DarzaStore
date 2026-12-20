import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import Dialog from "./Dialog.jsx";
import CartLines from "./CartLines.jsx";
import { Button } from "./ui.jsx";
import { formatPrice } from "../lib/money.js";
import { useCartSummary } from "../lib/useCartSummary.js";

export default function CartDrawer() {
  const { open, setOpen, lines } = useCart();
  const navigate = useNavigate();
  const summary = useCartSummary();
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onClose={close} title="Your cart" variant="drawer">
      <div className="flex h-full flex-col">
        <div className="flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? (
            <div className="py-12">
              <p className="font-display text-3xl font-extrabold tracking-[-0.03em]">Your cart is empty.</p>
              <p className="mt-3 text-[var(--muted)]">Start with the T-shirts.</p>
              <Button className="mt-8" onClick={() => { close(); navigate("/products"); }}>See the shop</Button>
            </div>
          ) : (
            <CartLines summary={summary} compact />
          )}
        </div>
        {lines.length > 0 && (
          <div className="border-t border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex justify-between font-display text-lg font-bold">
              <span>Subtotal</span>
              <span>{formatPrice(summary.subtotal)}</span>
            </div>
            <p className="mb-4 mt-1 text-sm text-[var(--muted)]">You pay in cash on delivery.</p>
            <div className="grid gap-2">
              <Button onClick={() => { close(); navigate("/checkout"); }} disabled={!summary.ready}>Checkout</Button>
              <Button variant="secondary" onClick={() => { close(); navigate("/cart"); }}>View cart</Button>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}
