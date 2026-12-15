import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, ShoppingBag, User, X } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useAuthActions } from "../api/hooks.js";
import ThemeSwitch from "./ThemeSwitch.jsx";
import { Container, Stitch } from "./ui.jsx";

function NavItem({ to, children, end, onClick }) {
  return (
    <NavLink to={to} end={end} onClick={onClick} className="relative block py-2 text-sm font-semibold">
      {({ isActive }) => (
        <>
          {children}
          {isActive && <Stitch className="absolute inset-x-0 bottom-0 text-[var(--accent)]" />}
        </>
      )}
    </NavLink>
  );
}

export default function Header() {
  const { user, isAdmin } = useAuth();
  const { count, setOpen, sewKey } = useCart();
  const { logout } = useAuthActions();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const close = () => setMenu(false);

  const links = (
    <>
      <NavItem to="/products" onClick={close}>Shop</NavItem>
      {user && <NavItem to="/orders" onClick={close}>My orders</NavItem>}
      {isAdmin && <NavItem to="/admin" onClick={close}>Admin</NavItem>}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[var(--bg)]/95 backdrop-blur-none">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link to="/" aria-label="Darza, home" className="shrink-0">
          <img src="/logo-full.svg" alt="" className="h-8 dark:hidden" />
          <img src="/logo-full-dark.svg" alt="" className="hidden h-8 dark:block" />
        </Link>

        <nav aria-label="Main" className="ml-10 hidden flex-1 items-center gap-6 md:flex">{links}</nav>

        <div className="flex items-center gap-1">
          <ThemeSwitch />
          {user ? (
            <button
              onClick={() => logout.mutate(undefined, { onSuccess: () => navigate("/") })}
              className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-[var(--surface)] sm:inline-flex"
            >
              <LogOut size={16} aria-hidden="true" /> Log out
            </button>
          ) : (
            <Link to="/login" className="hidden items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-[var(--surface)] sm:inline-flex">
              <User size={16} aria-hidden="true" /> Log in
            </Link>
          )}
          <button onClick={() => setOpen(true)} className="relative rounded-full p-2.5 hover:bg-[var(--surface)]" aria-label={`Open cart, ${count} items`}>
            <ShoppingBag size={20} />
            {count > 0 && (
              <span key={sewKey} className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-thread px-1 text-xs font-bold text-white">{count}</span>
            )}
          </button>
          <button onClick={() => setMenu((m) => !m)} className="rounded-full p-2.5 hover:bg-[var(--surface)] md:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu}>
            {menu ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </Container>

      {menu && (
        <nav aria-label="Mobile" className="border-t border-[var(--line)] px-4 py-3 md:hidden">
          <div className="flex flex-col">
            {links}
            {user ? (
              <button className="py-2 text-left text-sm font-semibold" onClick={() => { close(); logout.mutate(undefined, { onSuccess: () => navigate("/") }); }}>Log out</button>
            ) : (
              <NavItem to="/login" onClick={close}>Log in</NavItem>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
