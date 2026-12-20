import { useState } from "react";
import { Download } from "lucide-react";
import { downloadInvoice } from "../api/client.js";
import { Button, FormError, ProductImage } from "./ui.jsx";
import { formatPrice, sizePhrase } from "../lib/money.js";

// Items, address and invoice button. Used by the customer and by the admin.
export default function OrderDetail({ order, children }) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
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
  const a = order.shippingAddress;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14">
      <section aria-labelledby="items-title">
        <h2 id="items-title" className="mb-2 text-2xl">What's in it</h2>
        <ul className="divide-y divide-[var(--line)] border-b border-[var(--line)]">
          {order.items.map((i) => (
            <li key={i.product + i.size} className="flex items-center gap-4 py-4">
              <ProductImage src={i.imageUrl} alt={`${i.name}, ${i.color}`} className="aspect-[4/5] w-16 shrink-0 rounded-md sm:w-20" />
              <div className="min-w-0 flex-1">
                <p className="font-display font-bold">{i.name}</p>
                <p className="text-sm text-[var(--muted)]">
                  {i.color}, {sizePhrase(i.size)}
                  <br />
                  {i.quantity} × {formatPrice(i.unitPriceCents)}
                </p>
              </div>
              <p className="font-display font-bold">{formatPrice(i.unitPriceCents * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <p className="flex justify-between pt-5 font-display text-xl font-bold">
          <span>Total</span>
          <span>{formatPrice(order.totalCents)}</span>
        </p>
      </section>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
        <div className="rounded-xl bg-[var(--surface)] p-6 text-sm">
          {order.user?.name && (
            <div className="mb-5">
              <h2 className="font-display text-base">Customer</h2>
              <p className="mt-1">{order.user.name}<br /><span className="text-[var(--muted)]">{order.user.email}</span></p>
            </div>
          )}
          <h2 className="font-display text-base">Ship to</h2>
          <address className="mt-1 not-italic">{a.fullName}<br />{a.street}<br />{a.city}<br />{a.phone}</address>
          <h2 className="mt-5 font-display text-base">Payment</h2>
          <p className="mt-1">Cash on delivery</p>
        </div>
        <Button variant="secondary" onClick={onDownload} loading={busy} className="w-full py-3">
          <Download size={16} aria-hidden="true" /> Download invoice
        </Button>
        <FormError>{problem}</FormError>
        {children}
      </aside>
    </div>
  );
}
