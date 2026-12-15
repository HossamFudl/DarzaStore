import { forwardRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ChevronLeft, ChevronRight, ImageOff, Loader2 } from "lucide-react";

const cx = (...c) => c.filter(Boolean).join(" ");

const BASE = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
const VARIANTS = {
  primary: "bg-thread text-white hover:bg-thread-deep",
  secondary: "border border-[var(--line)] hover:bg-[var(--surface)]",
  ghost: "hover:bg-[var(--surface)]",
  danger: "border border-[var(--accent-text)] text-[var(--accent-text)] hover:bg-[var(--surface)]",
};

export function Button({ variant = "primary", loading, className, children, as: As = "button", ...props }) {
  return (
    <As className={cx(BASE, VARIANTS[variant], className)} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </As>
  );
}

export const LinkButton = ({ variant = "primary", className, ...props }) => (
  <Link className={cx(BASE, VARIANTS[variant], className)} {...props} />
);

export const Field = forwardRef(function Field({ label, error, hint, as = "input", className, children, ...props }, ref) {
  const id = props.id || `f-${props.name}`;
  const Tag = as;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <Tag
        id={id}
        ref={ref}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cx(
          "w-full rounded-lg border bg-[var(--bg)] px-3.5 py-2.5 text-base",
          error ? "border-[var(--accent-text)]" : "border-[var(--line)]"
        )}
        {...props}
      >
        {children}
      </Tag>
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-sm text-[var(--muted)]">{hint}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-[var(--accent-text)]">{error}</p>}
    </div>
  );
});

export const Skeleton = ({ className }) => <div className={cx("skeleton", className)} aria-hidden="true" />;

export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="aspect-[4/5] w-full rounded-xl" />
      <Skeleton className="mt-3 h-4 w-3/4" />
      <Skeleton className="mt-2 h-4 w-1/3" />
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <h2 className="text-xl">{title}</h2>
      {text && <p className="mt-2 text-[var(--muted)]">{text}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "We couldn't load this" }) {
  return (
    <div role="alert" className="mx-auto max-w-sm py-16 text-center">
      <AlertCircle className="mx-auto text-[var(--accent-text)]" size={32} aria-hidden="true" />
      <h2 className="mt-3 text-xl">{title}</h2>
      <p className="mt-2 text-[var(--muted)]">{error?.message || "Please try again."}</p>
      {onRetry && <Button variant="secondary" className="mt-6" onClick={onRetry}>Try again</Button>}
    </div>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return <p role="alert" className="rounded-lg border border-[var(--accent-text)] px-4 py-3 text-sm text-[var(--accent-text)]">{children}</p>;
}

// Shows the picture, or a neat placeholder when it is missing or fails.
export function ProductImage({ src, alt, className, contain = false }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={cx("flex items-center justify-center bg-[var(--soft)] text-[var(--muted)]", className)}>
        <ImageOff size={28} aria-hidden="true" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cx("bg-[var(--soft)]", contain ? "object-contain" : "object-cover", className)}
    />
  );
}

const STATUS = {
  PENDING: "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200",
  PAID: "bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-200",
  SHIPPED: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200",
  CANCELLED: "bg-[var(--surface)] text-[var(--muted)]",
};
export const StatusBadge = ({ status }) => (
  <span className={cx("inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold", STATUS[status])}>
    {status.charAt(0) + status.slice(1).toLowerCase()}
  </span>
);

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  const { page, totalPages } = meta;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-3">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
        <ChevronLeft size={16} /> Previous
      </Button>
      <span className="text-sm text-[var(--muted)]" aria-live="polite">Page {page} of {totalPages}</span>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page">
        Next <ChevronRight size={16} />
      </Button>
    </nav>
  );
}

// The running stitch: a dashed line with round ends.
export function Stitch({ className, vertical = false }) {
  return (
    <svg className={cx("stitch-svg", className)} aria-hidden="true" width={vertical ? 2 : "100%"} height={vertical ? "100%" : 2} preserveAspectRatio="none">
      <line x1={vertical ? 1 : 1} y1={vertical ? 1 : 1} x2={vertical ? 1 : "99%"} y2={vertical ? "99%" : 1} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeDasharray="7 8" />
    </svg>
  );
}

export const PageTitle = ({ children, sub }) => (
  <div className="mb-8">
    <h1 className="text-3xl sm:text-4xl">{children}</h1>
    {sub && <p className="mt-2 text-[var(--muted)]">{sub}</p>}
  </div>
);

export const Container = ({ className, ...props }) => <div className={cx("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)} {...props} />;

export { cx };
