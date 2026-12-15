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
            <div className="py-16 text-center">
              <p className="font-display text-xl">Your cart is empty.</p>
              <p className="mt-2 text-[var(--muted)]">Start with the T-shirts.</p>
              <Button className="mt-6" onClick={() => { close(); navigate("/products"); }}>See the T-shirts</Button>
            </div>
          ) : (
            <CartLines summary={summary} compact />
          )}
        </div>
        {lines.length > 0 && (
          <div className="border-t border-[var(--line)] p-5">
            <div className="mb-4 flex justify-between font-display text-lg">
              <span>Subtotal</span>
              <span>{formatPrice(summary.subtotal)}</span>
            </div>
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
