import { Check } from "lucide-react";
import { Stitch } from "./ui.jsx";

const STEPS = [
  ["PENDING", "Placed"],
  ["PAID", "Paid"],
  ["SHIPPED", "Shipped"],
];

// The steps of an order, joined by the running stitch.
export default function OrderProgress({ status }) {
  if (status === "CANCELLED") {
    return <p className="rounded-lg bg-[var(--surface)] px-4 py-3 text-sm">This order was cancelled. The items went back on the shelf.</p>;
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
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold ${
                  done ? "border-thread bg-thread text-white" : "border-[var(--line)] text-[var(--muted)]"
                }`}
              >
                {done ? <Check size={16} aria-hidden="true" /> : i + 1}
              </span>
              <span className={`text-xs font-semibold ${done ? "" : "text-[var(--muted)]"}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`mx-2 mt-4 flex-1 ${i < current ? "text-[var(--accent)]" : "text-[var(--line)]"}`}>
                <Stitch />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
