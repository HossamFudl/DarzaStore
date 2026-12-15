import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { routes } from "../App.jsx";
import { AuthProvider } from "../context/AuthContext.jsx";
import { CartProvider } from "../context/CartContext.jsx";
import { ThemeProvider } from "../context/ThemeContext.jsx";

const customer = { id: "u1", name: "Sara Ali", email: "sara@example.com", role: "CUSTOMER" };
const admin = { id: "u2", name: "Admin", email: "admin@example.com", role: "ADMIN" };
const tee = {
  id: "aaaaaaaaaaaaaaaaaaaaaaaa", name: "Oversized Tee", color: "White", priceCents: 2500, imageUrl: "/products/oversized-tee.svg",
  description: "", category: { id: "c1", name: "T-shirts" }, sizes: [{ size: "M", stock: 1 }],
};

const placedOrder = {
  id: "o1", number: "DRZ-1001", totalCents: 2500, status: "PENDING", createdAt: new Date().toISOString(), items: [],
  shippingAddress: { fullName: "Sara Ali", phone: "+20 100 000 0000", city: "Cairo", street: "12 Test Street" },
};

let me = null; // who is logged in
let orderStatus = 201;
const server = setupServer(
  http.get("*/api/auth/me", () => (me ? HttpResponse.json(me) : HttpResponse.json({ error: "Please log in" }, { status: 401 }))),
  http.get("*/api/products/:id", () => HttpResponse.json(tee)),
  http.get("*/api/products", () => HttpResponse.json({ data: [tee], meta: { page: 1, limit: 12, total: 1, totalPages: 1 } })),
  http.get("*/api/categories", () => HttpResponse.json({ data: [] })),
  http.get("*/api/orders/stats", () => HttpResponse.json({ revenueCents: 0, ordersCount: 0, byStatus: [], salesByDay: [], topProducts: [] })),
  http.post("*/api/orders", () =>
    orderStatus === 409
      ? HttpResponse.json({ error: "Not enough stock for Oversized Tee in size M" }, { status: 409 })
      : HttpResponse.json(placedOrder, { status: 201 })
  )
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
beforeEach(() => {
  localStorage.clear();
  me = null;
  orderStatus = 201;
});

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <ThemeProvider>
      <QueryClientProvider client={client}>
        <AuthProvider>
          <CartProvider>
            <RouterProvider router={router} />
          </CartProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
  return router;
}

describe("admin route protection", () => {
  it("sends a visitor to the login page", async () => {
    const router = renderAt("/admin");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(router.state.location.state.from).toBe("/admin");
  });

  it("sends a customer away from the admin area", async () => {
    me = customer;
    const router = renderAt("/admin/products");
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    expect(screen.queryByRole("heading", { name: "Products" })).not.toBeInTheDocument();
  });

  it("lets the admin in", async () => {
    me = admin;
    const router = renderAt("/admin");
    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/admin");
  });

  it("sends a visitor who opens the checkout to the login page", async () => {
    const router = renderAt("/checkout");
    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
  });
});

describe("checkout", () => {
  async function fillAndSubmit() {
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText("Phone"), "+20 100 000 0000");
    await user.type(screen.getByLabelText("City"), "Cairo");
    await user.type(screen.getByLabelText("Street and building"), "12 Test Street");
    const button = await screen.findByRole("button", { name: "Place order" });
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);
  }

  it("says which item is the problem on a 409, and keeps the cart", async () => {
    me = customer;
    orderStatus = 409;
    localStorage.setItem("darza-cart", JSON.stringify([{ product: tee.id, size: "M", quantity: 1 }]));
    renderAt("/checkout");
    await fillAndSubmit();

    expect(await screen.findByText(/Not enough stock for Oversized Tee in size M/)).toBeInTheDocument();
    expect(screen.getByText(/Your cart is kept/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("darza-cart"))).toHaveLength(1);
  });

  it("blocks the order when the cart asks for more than the stock", async () => {
    me = customer;
    localStorage.setItem("darza-cart", JSON.stringify([{ product: tee.id, size: "M", quantity: 3 }]));
    renderAt("/checkout");
    expect(await screen.findByText("Only 1 left")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place order" })).toBeDisabled();
  });

  it("clears the cart and opens the confirmation after a good order", async () => {
    me = customer;
    localStorage.setItem("darza-cart", JSON.stringify([{ product: tee.id, size: "M", quantity: 1 }]));
    const router = renderAt("/checkout");
    await fillAndSubmit();
    await waitFor(() => expect(router.state.location.pathname).toBe("/orders/o1/confirmation"));
    expect(await screen.findByText(/Order DRZ-1001 is in/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("darza-cart"))).toEqual([]);
  });
});
