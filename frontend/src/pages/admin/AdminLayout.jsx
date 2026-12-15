import { NavLink, Outlet } from "react-router-dom";
import { Container, Stitch } from "../../components/ui.jsx";

const LINKS = [
  ["/admin", "Dashboard", true],
  ["/admin/products", "Products"],
  ["/admin/categories", "Categories"],
  ["/admin/orders", "Orders"],
];

export default function AdminLayout() {
  return (
    <Container className="py-8">
      <nav aria-label="Admin" className="mb-8 flex gap-6 overflow-x-auto border-b border-[var(--line)]">
        {LINKS.map(([to, label, end]) => (
          <NavLink key={to} to={to} end={end} className="relative shrink-0 py-3 text-sm font-semibold">
            {({ isActive }) => (
              <>
                {label}
                {isActive && <Stitch className="absolute inset-x-0 bottom-0 text-[var(--accent)]" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </Container>
  );
}
