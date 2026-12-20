import { Check } from "lucide-react";
import { Stitch } from "./ui.jsx";

const STEPS = [
  ["PENDING", "Placed"],
  ["PAID", "Paid"],
  ["SHIPPED", "Shipped"],
];

// The steps of an order, joined by the running stitch. The stitch is red as far as the order has come.
export default function OrderProgress({ status }) {
  if (status === "CANCELLED") {
    return (
      <p className="border-l-2 border-[var(--muted)] py-1 pl-4 text-[var(--muted)]">
        This order was cancelled. The items went back on the shelf.
      </p>
    );
  }
  const current = STEPS.findIndex(([s]) => s === status);
  return (
    <ol className="flex items-start" aria-label="Order progress">
      {STEPS.map(([key, label], i) => {
        const done = i <= current;
        return (
          <li key={key} className="flex flex-1 items-start last:flex-none" aria-current={i === current ? "step" : undefined}>
            <div className="flex flex-col items-center gap-2">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-sm font-bold ${
                  done ? "border-thread bg-thread text-white" : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                {done ? <Check size={18} aria-hidden="true" /> : i + 1}
              </span>
              <span className={`text-sm font-semibold ${done ? "" : "text-[var(--muted)]"}`}>
                {label}
                <span className="sr-only">{done ? ", done" : ", not yet"}</span>
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`mx-3 mt-5 flex-1 ${i < current ? "text-[var(--accent)]" : "text-[var(--line)]"}`}>
                <Stitch />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
