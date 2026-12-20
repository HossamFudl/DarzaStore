import { Link } from "react-router-dom";
import { useCategories } from "../api/hooks.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Container } from "./ui.jsx";

const linkClass = "hover:text-[var(--text)] hover:underline underline-offset-4";

export default function Footer() {
  const categories = useCategories();
  const { user } = useAuth();

  return (
    <footer className="mt-24 border-t border-[var(--line)] pb-10 pt-14 text-sm text-[var(--muted)]">
      <Container>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Link to="/" aria-label="Darza, home" className="inline-block">
              <img src="/logo-full.svg" alt="" width="145" height="32" className="h-8 w-auto dark:hidden" />
              <img src="/logo-full-dark.svg" alt="" width="145" height="32" className="hidden h-8 w-auto dark:block" />
            </Link>
            <p className="mt-4 max-w-xs">Simple, well-sewn clothes for every day. Made close to home.</p>
          </div>

          <nav aria-labelledby="f-shop">
            <h2 id="f-shop" className="font-display text-sm font-bold text-[var(--text)]">Shop</h2>
            <ul className="mt-3 space-y-2">
              <li><Link to="/products" className={linkClass}>Everything</Link></li>
              {(categories.data || []).map((c) => (
                <li key={c.id}><Link to={`/products?category=${c.id}`} className={linkClass}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="f-account">
            <h2 id="f-account" className="font-display text-sm font-bold text-[var(--text)]">Your account</h2>
            <ul className="mt-3 space-y-2">
              <li><Link to="/cart" className={linkClass}>Cart</Link></li>
              {user ? (
                <li><Link to="/orders" className={linkClass}>My orders</Link></li>
              ) : (
                <>
                  <li><Link to="/login" className={linkClass}>Log in</Link></li>
                  <li><Link to="/register" className={linkClass}>Create an account</Link></li>
                </>
              )}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-sm font-bold text-[var(--text)]">Say hello</h2>
            <p className="mt-3"><a href="mailto:hello@darza.example" className={linkClass}>hello@darza.example</a></p>
            <p className="mt-2">Cairo</p>
          </div>
        </div>

        <div className="mt-14 border-t border-[var(--line)] pt-6">
          <p className="max-w-2xl text-xs">
            Darza is an invented brand for a portfolio project. Nothing here is for sale, and payments are not real.
          </p>
        </div>
      </Container>
    </footer>
  );
}
