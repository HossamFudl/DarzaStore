import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { cx } from "./ui.jsx";

// True once the element has scrolled into view.
function useInView() {
  const ref = useRef(null);
  // No observer (old browser, tests): just show the stitch.
  const [inView, setInView] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

// Steps in a row (a column on phones), joined by the running stitch, which is sewn in when they come into view.
// steps: [{ title, text, done? }]. A done step shows a filled thread-red marker with a tick.
export default function SewnSteps({ steps, className }) {
  const [ref, inView] = useInView();
  const cols = { 3: "md:grid-cols-3", 4: "md:grid-cols-4" }[steps.length] || "md:grid-cols-4";
  return (
    <ol ref={ref} className={cx("grid gap-10 md:gap-8", cols, inView && "is-sewn", className)}>
      {steps.map(({ title, text, done }, i) => (
        <li key={title} className="relative pl-14 md:pl-0">
          <span
            className={cx(
              "absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-sm font-bold md:static",
              done ? "border-thread bg-thread text-white" : "border-[var(--text)]"
            )}
          >
            {done ? <Check size={18} aria-label="Done" /> : i + 1}
          </span>
          {i < steps.length - 1 && (
            <span className="step-stitch absolute text-[var(--accent)]" style={{ transitionDelay: `${i * 280}ms` }} aria-hidden="true" />
          )}
          <h3 className="text-lg md:mt-5">{title}</h3>
          {text && <p className="mt-1.5 text-[var(--muted)]">{text}</p>}
        </li>
      ))}
    </ol>
  );
}
