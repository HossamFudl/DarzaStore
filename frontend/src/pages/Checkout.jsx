import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCreateOrder } from "../api/hooks.js";
import { applyFieldErrors } from "../api/client.js";
import { Button, Container, EmptyState, ErrorState, Field, FormError, LinkButton, PageTitle, ProductImage, Skeleton } from "../components/ui.jsx";
import { addressSchema } from "../lib/schemas.js";
import { formatPrice, sizeLabel } from "../lib/money.js";
import { useCartSummary } from "../lib/useCartSummary.js";

const FIELDS = ["fullName", "phone", "city", "street"];

export default function Checkout() {
  const { user } = useAuth();
  const { lines, clear } = useCart();
  const navigate = useNavigate();
  const summary = useCartSummary();
  const createOrder = useCreateOrder();
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: { fullName: user?.name || "", phone: "", city: "", street: "" },
  });

  if (lines.length === 0 && !createOrder.isSuccess) {
    return (
      <Container className="py-10">
        <EmptyState title="Your cart is empty." text="Start with the T-shirts." action={<LinkButton to="/products">See the shop</LinkButton>} />
      </Container>
    );
  }

  const onSubmit = (address) => {
    if (createOrder.isPending || !summary.ready) return;
    setFormError("");
    createOrder.mutate(
      { items: lines.map(({ product, size, quantity }) => ({ product, size, quantity })), shippingAddress: address },
      {
        onSuccess: (order) => {
          clear();
          navigate(`/orders/${order.id}/confirmation`, { replace: true });
        },
        onError: (e) => {
          if (e.status === 400 && applyFieldErrors(e, setError, FIELDS)) return;
          // On a 409 we say which item is the problem, and keep the cart.
          setFormError(e.status === 409 ? `${e.message}. Your cart is kept: change the quantity or remove the item, then try again.` : e.message);
          summary.refetch();
        },
      }
    );
  };

  return (
    <Container className="py-10">
      <PageTitle>Checkout</PageTitle>
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <h2 className="text-xl">Where should we send it?</h2>
          <Field label="Full name" autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
          <Field label="Phone" type="tel" autoComplete="tel" hint="So the courier can call you." error={errors.phone?.message} {...register("phone")} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="City" autoComplete="address-level2" error={errors.city?.message} {...register("city")} />
            <Field label="Street and building" autoComplete="street-address" error={errors.street?.message} {...register("street")} />
          </div>
          <div className="rounded-xl bg-[var(--surface)] p-4 text-sm"><strong>Payment:</strong> cash on delivery. Nothing to pay now.</div>
          <FormError>{formError}</FormError>
          <Button type="submit" loading={createOrder.isPending} disabled={!summary.ready} className="w-full sm:w-auto">Place order</Button>
          {summary.data && !summary.ready && (
            <p className="text-sm text-[var(--accent-text)]">
              Some items in your cart need attention. <Link to="/cart" className="underline">Go to the cart</Link>.
            </p>
          )}
        </form>

        <aside className="h-fit rounded-2xl bg-[var(--surface)] p-6" aria-label="Order summary">
          <h2 className="text-lg">Your order</h2>
          {summary.isLoading ? (
            <Skeleton className="mt-4 h-32 w-full" />
          ) : summary.isError ? (
            <ErrorState error={summary.error} onRetry={summary.refetch} />
          ) : (
            <ul className="mt-4 space-y-4">
              {summary.resolved.map((l) => (
                <li key={l.key} className="flex gap-3">
                  <ProductImage src={l.product?.imageUrl} alt="" className="h-20 w-16 shrink-0 rounded-md" />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold">{l.product?.name || "Product removed"}</p>
                    <p className="text-[var(--muted)]">{sizeLabel(l.size)} · Qty {l.quantity}</p>
                    {l.status !== "ok" && (
                      <p className="text-[var(--accent-text)]">
                        {l.status === "low" ? `Only ${l.available} left` : l.status === "soldout" ? "Sold out in this size" : "No longer sold"}
                      </p>
                    )}
                  </div>
                  {l.product && <p className="text-sm font-semibold">{formatPrice(l.product.priceCents * l.quantity)}</p>}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-5 flex justify-between border-t border-[var(--line)] pt-4 font-display text-lg font-bold">
            <span>Total</span>
            <span>{formatPrice(summary.subtotal)}</span>
          </p>
        </aside>
      </div>
    </Container>
  );
}
