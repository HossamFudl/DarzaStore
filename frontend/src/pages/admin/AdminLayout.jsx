import { NavLink, Outlet } from "react-router-dom";
import { Container, Stitch } from "../../components/ui.jsx";

const LINKS = [
  ["/admin", "Dashboard", true],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/orders", "Orders"],
];

// The admin area sits on a fog band, so it's clear you're behind the counter, not in the shop.
export default function AdminLayout() {
  return (
    <>
      <div className="border-b border-[var(--line)] bg-[var(--surface)]">
        <Container>
          <p className="pt-6 font-display text-sm font-bold text-[var(--muted)]">Shop admin</p>
          <nav aria-label="Admin" className="mt-2 flex gap-7 overflow-x-auto">
            {LINKS.map(([to, label, end]) => (
              <NavLink key={to} to={to} end={end} className="relative shrink-0 py-3 font-display font-bold">
                {({ isActive }) => (
                  <>
                    <span className={isActive ? "" : "text-[var(--muted)] hover:text-[var(--text)]"}>{label}</span>
                    {isActive && <Stitch className="absolute inset-x-0 bottom-0 text-[var(--accent)]" />}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </Container>
      </div>
      <Container className="py-10">
        <Outlet />
      </Container>
    </>
  );
}
