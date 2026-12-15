import { Link } from "react-router-dom";
import { Container } from "./ui.jsx";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--line)] py-10 text-sm text-[var(--muted)]">
      <Container className="flex flex-col justify-between gap-4 sm:flex-row">
        <div>
          <p className="font-display text-base font-bold text-[var(--text)]">Darza <span lang="ar">درزة</span></p>
          <p>Made close to home.</p>
        </div>
        <div>
          <Link to="/products" className="hover:underline">Shop</Link>
          <p className="mt-2 max-w-sm">Darza is an invented brand for a portfolio project. Payments are not real: you pay on delivery.</p>
        </div>
      </Container>
    </footer>
  );
}
