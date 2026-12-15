import { http, HttpResponse, delay } from "msw";
import { db, LOGINS, makeOrder, newId, orderItem } from "./data.js";
import { makeInvoicePdf } from "./pdf.js";

const A = "/api";
const err = (status, error, details) => HttpResponse.json({ error, details }, { status });
const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "ONE"];
const TRANSITIONS = { PENDING: ["PAID", "CANCELLED"], PAID: ["SHIPPED", "CANCELLED"], SHIPPED: [], CANCELLED: [] };
const strip = ({ password: _password, ...user }) => user;
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

function currentUser() {
  const token = /(?:^|;\s*)mock-token=([^;]+)/.exec(document.cookie)?.[1];
  const id = token && db.sessions.get(token);
  return db.users.find((u) => u.id === id) || null;
}
function login(user) {
  const token = newId();
  db.sessions.set(token, user.id);
  document.cookie = `mock-token=${token}; path=/`;
}
const needLogin = (req) => {
  const user = currentUser(req);
  return user ? { user } : { res: err(401, "Please log in") };
};
const needAdmin = (req) => {
  const { user, res } = needLogin(req);
  if (res) return { res };
  return user.role === "ADMIN" ? { user } : { res: err(403, "Admins only") };
};

const withCategory = (p) => ({ ...p, category: db.categories.find((c) => c.id === p.category) });
const paginate = (list, url) => {
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get("limit")) || 12));
  return { data: list.slice((page - 1) * limit, page * limit), meta: { page, limit, total: list.length, totalPages: Math.ceil(list.length / limit) } };
};
const orderView = (o, withUser) => {
  if (!withUser) return o;
  const u = db.users.find((x) => x.id === o.user);
  return { ...o, user: u ? publicUser(u) : { id: o.user, name: "Deleted user", email: "" } };
};

function validateProduct(body, partial) {
  const details = [];
  const bad = (field, message) => details.push({ field, message });
  const has = (k) => body[k] !== undefined;
  if (!partial || has("name")) if (typeof body.name !== "string" || body.name.trim().length < 2 || body.name.length > 100) bad("name", "Name must be 2 to 100 characters");
  if (!partial || has("color")) if (typeof body.color !== "string" || body.color.trim().length < 2) bad("color", "Colour must be 2 to 30 characters");
  if (!partial || has("priceCents")) if (!Number.isInteger(body.priceCents) || body.priceCents < 1) bad("priceCents", "Price must be a whole number of cents, at least 1");
  if (!partial || has("category")) if (!db.categories.some((c) => c.id === body.category)) bad("category", "This category does not exist");
  if (!partial || has("sizes")) {
    const s = body.sizes;
    if (!Array.isArray(s) || s.length === 0) bad("sizes", "Add at least one size");
    else if (s.some((x) => !SIZES.includes(x.size) || !Number.isInteger(x.stock) || x.stock < 0)) bad("sizes", "Each size needs a valid name and a stock of 0 or more");
    else if (new Set(s.map((x) => x.size)).size !== s.length) bad("sizes", "Each size can appear only once");
  }
  if (partial && Object.keys(body).length === 0) bad("", "Send at least one field");
  return details;
}

export const handlers = [
  http.get(`${A}/health`, () => HttpResponse.json({ status: "ok" })),

  // ---- auth
  http.post(`${A}/auth/register`, async ({ request }) => {
    await delay(250);
    const b = await request.json();
    const details = [];
    if (!b.name || b.name.trim().length < 2) details.push({ field: "name", message: "Name must be at least 2 characters" });
    if (!/^\S+@\S+\.\S+$/.test(b.email || "")) details.push({ field: "email", message: "Invalid email" });
    if (!b.password || b.password.length < 8) details.push({ field: "password", message: "Password must be at least 8 characters" });
    if (details.length) return err(400, "Validation failed", details);
    const email = b.email.trim().toLowerCase();
    if (db.users.some((u) => u.email === email)) return err(409, "This email already has an account");
    const now = new Date().toISOString();
    const user = { id: newId(), name: b.name.trim(), email, password: b.password, role: "CUSTOMER", createdAt: now, updatedAt: now };
    db.users.push(user);
    login(user);
    return HttpResponse.json(strip(user), { status: 201 });
  }),
  http.post(`${A}/auth/login`, async ({ request }) => {
    await delay(250);
    const b = await request.json();
    const user = db.users.find((u) => u.email === (b.email || "").trim().toLowerCase());
    if (!user || user.password !== b.password) return err(401, "Invalid email or password");
    login(user);
    return HttpResponse.json(strip(user));
  }),
  http.post(`${A}/auth/logout`, () => {
    document.cookie = "mock-token=; path=/; max-age=0";
    return new HttpResponse(null, { status: 204 });
  }),
  http.get(`${A}/auth/me`, () => {
    const user = currentUser();
    return user ? HttpResponse.json(strip(user)) : err(401, "Please log in");
  }),

  // ---- categories
  http.get(`${A}/categories`, async () => {
    await delay(150);
    return HttpResponse.json({ data: [...db.categories].sort((a, b) => a.name.localeCompare(b.name)) });
  }),
  http.post(`${A}/categories`, async ({ request }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const { name } = await request.json();
    if (!name || name.trim().length < 2 || name.trim().length > 50) return err(400, "Validation failed", [{ field: "name", message: "Name must be 2 to 50 characters" }]);
    if (db.categories.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())) return err(409, "This name already exists");
    const c = { id: newId(), name: name.trim() };
    db.categories.push(c);
    return HttpResponse.json(c, { status: 201 });
  }),
  http.patch(`${A}/categories/:id`, async ({ request, params }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const c = db.categories.find((x) => x.id === params.id);
    if (!c) return err(404, "Category not found");
    const { name } = await request.json();
    if (!name || name.trim().length < 2) return err(400, "Validation failed", [{ field: "name", message: "Name must be 2 to 50 characters" }]);
    if (db.categories.some((x) => x.id !== c.id && x.name.toLowerCase() === name.trim().toLowerCase())) return err(409, "This name already exists");
    c.name = name.trim();
    return HttpResponse.json(c);
  }),
  http.delete(`${A}/categories/:id`, ({ request, params }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    if (db.products.some((p) => p.category === params.id)) return err(409, "This category still has products");
    const i = db.categories.findIndex((c) => c.id === params.id);
    if (i < 0) return err(404, "Category not found");
    db.categories.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // ---- products
  http.get(`${A}/products`, async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const q = url.searchParams;
    let list = [...db.products];
    if (q.get("search")) list = list.filter((p) => p.name.toLowerCase().includes(q.get("search").toLowerCase()));
    if (q.get("category")) list = list.filter((p) => p.category === q.get("category"));
    if (q.get("size")) list = list.filter((p) => p.sizes.some((s) => s.size === q.get("size") && s.stock > 0));
    const sorts = {
      price: (a, b) => a.priceCents - b.priceCents,
      "-price": (a, b) => b.priceCents - a.priceCents,
      name: (a, b) => a.name.localeCompare(b.name),
      newest: (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    };
    list.sort(sorts[q.get("sort")] || sorts.newest);
    const result = paginate(list, url);
    return HttpResponse.json({ ...result, data: result.data.map(withCategory) });
  }),
  http.get(`${A}/products/:id`, async ({ params }) => {
    await delay(120);
    const p = db.products.find((x) => x.id === params.id);
    return p ? HttpResponse.json(withCategory(p)) : err(404, "Product not found");
  }),
  http.post(`${A}/products`, async ({ request }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const b = await request.json();
    const details = validateProduct(b, false);
    if (details.length) return err(400, "Validation failed", details);
    const now = new Date().toISOString();
    const p = { id: newId(), name: b.name.trim(), description: b.description || "", color: b.color.trim(), priceCents: b.priceCents, imageUrl: b.imageUrl || "", category: b.category, sizes: b.sizes, createdAt: now, updatedAt: now };
    db.products.push(p);
    return HttpResponse.json(withCategory(p), { status: 201 });
  }),
  http.patch(`${A}/products/:id`, async ({ request, params }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const p = db.products.find((x) => x.id === params.id);
    if (!p) return err(404, "Product not found");
    const b = await request.json();
    const details = validateProduct(b, true);
    if (details.length) return err(400, "Validation failed", details);
    Object.assign(p, b, { updatedAt: new Date().toISOString() });
    return HttpResponse.json(withCategory(p));
  }),
  http.delete(`${A}/products/:id`, ({ request, params }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const i = db.products.findIndex((p) => p.id === params.id);
    if (i < 0) return err(404, "Product not found");
    db.products.splice(i, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // ---- orders (stats must come before :id)
  http.get(`${A}/orders/stats`, ({ request }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const counted = db.orders.filter((o) => o.status !== "CANCELLED");
    const byDay = {};
    const sold = {};
    for (const o of counted) {
      const day = o.createdAt.slice(0, 10);
      byDay[day] = (byDay[day] || 0) + o.totalCents;
      for (const i of o.items) sold[i.product] = { id: i.product, name: i.name, sold: (sold[i.product]?.sold || 0) + i.quantity };
    }
    return HttpResponse.json({
      revenueCents: counted.reduce((s, o) => s + o.totalCents, 0),
      ordersCount: db.orders.length,
      byStatus: ["PENDING", "PAID", "SHIPPED", "CANCELLED"].map((status) => ({ status, count: db.orders.filter((o) => o.status === status).length })).filter((s) => s.count),
      salesByDay: Object.entries(byDay).sort(([a], [b]) => a.localeCompare(b)).map(([date, revenueCents]) => ({ date, revenueCents })),
      topProducts: Object.values(sold).sort((a, b) => b.sold - a.sold).slice(0, 5),
    });
  }),
  http.get(`${A}/orders/mine`, async ({ request }) => {
    const { user, res } = needLogin(request);
    if (res) return res;
    await delay(150);
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const list = db.orders.filter((o) => o.user === user.id && (!status || o.status === status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return HttpResponse.json(paginate(list, url));
  }),
  http.get(`${A}/orders`, async ({ request }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    await delay(150);
    const url = new URL(request.url);
    const { status, search } = Object.fromEntries(url.searchParams);
    const list = db.orders
      .filter((o) => (!status || o.status === status) && (!search || o.number.toLowerCase().includes(search.toLowerCase())))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const result = paginate(list, url);
    return HttpResponse.json({ ...result, data: result.data.map((o) => orderView(o, true)) });
  }),
  http.post(`${A}/orders`, async ({ request }) => {
    const { user, res } = needLogin(request);
    if (res) return res;
    await delay(400);
    const b = await request.json();
    const details = [];
    const a = b.shippingAddress || {};
    if (!a.fullName || a.fullName.trim().length < 2) details.push({ field: "shippingAddress.fullName", message: "Name must be 2 to 100 characters" });
    if (!/^\+?[0-9 ]{7,20}$/.test(a.phone || "")) details.push({ field: "shippingAddress.phone", message: "Invalid phone number" });
    if (!a.city || a.city.trim().length < 2) details.push({ field: "shippingAddress.city", message: "City must be 2 to 60 characters" });
    if (!a.street || a.street.trim().length < 5) details.push({ field: "shippingAddress.street", message: "Street must be 5 to 200 characters" });
    if (!Array.isArray(b.items) || b.items.length === 0) details.push({ field: "items", message: "Add at least one item" });
    if (details.length) return err(400, "Validation failed", details);

    const seen = new Set();
    for (const i of b.items) {
      const key = `${i.product}:${i.size}`;
      if (seen.has(key)) return err(400, "Validation failed", [{ field: "items", message: "The same product and size can appear only once" }]);
      seen.add(key);
      if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 20) return err(400, "Validation failed", [{ field: "items", message: "Quantity must be 1 to 20" }]);
    }
    const lines = [];
    for (const i of b.items) {
      const p = db.products.find((x) => x.id === i.product);
      if (!p) return err(400, "A product in your order no longer exists");
      const s = p.sizes.find((x) => x.size === i.size);
      if (!s || s.stock < i.quantity) return err(409, `Not enough stock for ${p.name} in size ${i.size}`);
      lines.push({ p, s, i });
    }
    for (const { s, i } of lines) s.stock -= i.quantity;
    const order = makeOrder(user.id, lines.map(({ p, i }) => orderItem(p, i.size, i.quantity)), "PENDING", undefined, a);
    db.orders.push(order);
    return HttpResponse.json(order, { status: 201 });
  }),
  http.get(`${A}/orders/:id/invoice`, ({ request, params }) => {
    const { user, res } = needLogin(request);
    if (res) return res;
    const o = db.orders.find((x) => x.id === params.id);
    if (!o || (user.role !== "ADMIN" && o.user !== user.id)) return err(404, "Order not found");
    return new HttpResponse(makeInvoicePdf(o), { headers: { "Content-Type": "application/pdf" } });
  }),
  http.get(`${A}/orders/:id`, async ({ request, params }) => {
    const { user, res } = needLogin(request);
    if (res) return res;
    await delay(120);
    const o = db.orders.find((x) => x.id === params.id);
    if (!o || (user.role !== "ADMIN" && o.user !== user.id)) return err(404, "Order not found");
    return HttpResponse.json(orderView(o, true));
  }),
  http.patch(`${A}/orders/:id/status`, async ({ request, params }) => {
    const { res } = needAdmin(request);
    if (res) return res;
    const o = db.orders.find((x) => x.id === params.id);
    if (!o) return err(404, "Order not found");
    const { status } = await request.json();
    if (!TRANSITIONS[o.status]?.includes(status)) return err(409, `An order that is ${o.status} cannot become ${status}`);
    if (status === "CANCELLED") {
      for (const i of o.items) {
        const s = db.products.find((p) => p.id === i.product)?.sizes.find((x) => x.size === i.size);
        if (s) s.stock += i.quantity;
      }
    }
    o.status = status;
    o.updatedAt = new Date().toISOString();
    return HttpResponse.json(orderView(o, true));
  }),
];

export { LOGINS };
