import { Link } from "react-router-dom";
import { useCategories } from "../api/hooks.js";
import { Container, LinkButton } from "../components/ui.jsx";

export default function NotFound() {
  const categories = useCategories();
  return (
    <Container className="grid gap-12 py-16 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:py-24">
      <div>
        <p className="font-display text-sm font-bold text-[var(--muted)]">Error 404</p>
        <h1 className="mt-3 text-[clamp(2.75rem,7vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">We can't find that page.</h1>
        <p className="mt-6 max-w-md text-lg text-[var(--muted)]">It may have moved, or the link has a typo. The shop is still where it was.</p>
        <LinkButton to="/products" className="mt-10 px-7 py-3.5 text-base">Back to the shop</LinkButton>
      </div>
      {(categories.data || []).length > 0 && (
        <nav aria-labelledby="nf-types" className="md:pt-10">
          <h2 id="nf-types" className="text-xl">Or go straight to</h2>
          <ul className="mt-4 border-t border-[var(--line)]">
            {categories.data.map((c) => (
              <li key={c.id} className="border-b border-[var(--line)]">
                <Link to={`/products?category=${c.id}`} className="block py-3 font-display text-2xl font-extrabold tracking-[-0.03em] transition-transform hover:translate-x-1.5">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </Container>
  );
}
