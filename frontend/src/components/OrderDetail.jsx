import { useState } from "react";
import { Download } from "lucide-react";
import { downloadInvoice } from "../api/client.js";
import { Button, FormError, ProductImage, StatusBadge } from "./ui.jsx";
import { formatDate, formatPrice, sizeLabel } from "../lib/money.js";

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
    <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
      <div>
        <ul className="divide-y divide-[var(--line)]">
          {order.items.map((i) => (
            <li key={i.product + i.size} className="flex gap-4 py-4">
              <ProductImage src={i.imageUrl} alt={`${i.name}, ${i.color}`} className="aspect-[4/5] w-16 rounded-lg" />
              <div className="flex-1">
                <p className="font-display font-bold">{i.name}</p>
                <p className="text-sm text-[var(--muted)]">{i.color} · {sizeLabel(i.size)} · Qty {i.quantity}</p>
              </div>
              <p className="font-display font-bold">{formatPrice(i.unitPriceCents * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <p className="flex justify-between border-t border-[var(--line)] pt-4 font-display text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(order.totalCents)}</span>
        </p>
      </div>
      <aside className="space-y-6">
        <div className="rounded-2xl bg-[var(--surface)] p-5 text-sm">
          <p className="mb-2"><StatusBadge status={order.status} /></p>
          <p className="text-[var(--muted)]">Placed {formatDate(order.createdAt)}</p>
          {order.user?.name && (
            <p className="mt-3"><strong>{order.user.name}</strong><br />{order.user.email}</p>
          )}
          <h2 className="mt-4 font-display text-base">Ship to</h2>
          <address className="mt-1 not-italic">{a.fullName}<br />{a.street}<br />{a.city}<br />{a.phone}</address>
          <p className="mt-3 text-[var(--muted)]">Payment: cash on delivery</p>
        </div>
        <Button variant="secondary" onClick={onDownload} loading={busy} className="w-full">
          <Download size={16} aria-hidden="true" /> Download invoice
        </Button>
        <FormError>{problem}</FormError>
        {children}
      </aside>
    </div>
  );
}
