import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import OrderProgress from "./OrderProgress.jsx";
import { StatusBadge } from "./ui.jsx";
import { formatDate } from "../lib/money.js";

// The top of an order page, for the customer and the admin: the way back, the number, the date and the progress.
export default function OrderHeader({ order, backTo, backLabel }) {
  return (
    <div className="mb-14">
      <Link to={backTo} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)]">
        <ChevronLeft size={16} aria-hidden="true" /> {backLabel}
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-8">
        <div>
          <h1 className="text-[clamp(2.25rem,5vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.035em]">Order {order.number}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-[var(--muted)]">
            Placed {formatDate(order.createdAt)} <StatusBadge status={order.status} />
          </p>
        </div>
        <div className="w-full max-w-md">
          <OrderProgress status={order.status} />
        </div>
      </div>
    </div>
  );
}
