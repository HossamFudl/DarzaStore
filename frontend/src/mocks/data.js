// In-memory data for mock mode. It resets on every page reload.
let seq = 1;
const id = () => (seq++).toString(16).padStart(24, "0");
const daysAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString();

export const LOGINS = {
  customer: { name: "Sara Ali", email: "sara@example.com", password: "password123", role: "CUSTOMER" },
  admin: { name: "Admin", email: "admin@example.com", password: "admin12345", role: "ADMIN" },
};

export const db = { users: [], categories: [], products: [], orders: [], orderCounter: 0, sessions: new Map() };

const CATALOG = {
  "T-shirts": [
    ["Oversized Tee", "White", 2500, "oversized-tee", "A heavy cotton T-shirt with a loose, boxy cut.", { S: 12, M: 20, L: 18, XL: 8 }],
    ["Striped Tee", "Red and white", 2900, "striped-tee", "Soft cotton with woven stripes and a regular fit.", { S: 10, M: 14, L: 3, XL: 0 }],
  ],
  Hoodies: [
    ["Everyday Hoodie", "Charcoal", 5900, "everyday-hoodie", "Brushed inside, with a double-layer hood and no drawstring.", { S: 6, M: 12, L: 12, XL: 6, XXL: 2 }],
    ["Half-Zip Sweatshirt", "Sky blue", 5400, "half-zip", "A mid-weight sweatshirt with a short metal zip.", { XS: 4, S: 8, M: 8, L: 5 }],
  ],
  Outerwear: [["Work Jacket", "Olive", 8900, "work-jacket", "A cotton canvas jacket with three deep pockets.", { M: 7, L: 9, XL: 4 }]],
  Trousers: [["Wide-Leg Jeans", "Indigo", 6900, "wide-leg-jeans", "Rigid denim with a high waist and a straight, wide leg.", { S: 9, M: 11, L: 7 }]],
  Accessories: [
    ["Stitch Cap", "Red", 1900, "stitch-cap", "A washed cotton cap with the Darza stitch on the front.", { ONE: 40 }],
    ["Canvas Tote", "Natural", 1500, "canvas-tote", "A thick canvas bag with long handles.", { ONE: 0 }],
  ],
};

export function resetDb() {
  seq = 1;
  db.users = Object.values(LOGINS).map((u) => ({ id: id(), ...u, createdAt: daysAgo(30), updatedAt: daysAgo(30) }));
  db.categories = [];
  db.products = [];
  db.orders = [];
  db.orderCounter = 0;
  db.sessions = new Map();

  let age = 1; // the first catalog items (the T-shirts) are the newest
  for (const [catName, items] of Object.entries(CATALOG)) {
    const category = { id: id(), name: catName };
    db.categories.push(category);
    for (const [name, color, priceCents, image, description, stock] of items) {
      db.products.push({
        id: id(), name, color, priceCents, description, imageUrl: `/products/${image}.svg`,
        category: category.id, createdAt: daysAgo(age++), updatedAt: daysAgo(age),
        sizes: Object.entries(stock).map(([size, count]) => ({ size, stock: count })),
      });
    }
  }

  // a few old orders, so the dashboard and "My orders" are not empty
  const sara = db.users[0];
  const seedOrders = [
    [[0, "M", 2], [4, "ONE", 1], "SHIPPED", 9],
    [[2, "L", 1], null, "PAID", 5],
    [[5, "M", 1], [0, "L", 1], "PENDING", 2],
    [[3, "S", 1], null, "CANCELLED", 3],
    [[6, "ONE", 3], null, "SHIPPED", 6],
  ];
  for (const [a, b, status, ago] of seedOrders) {
    const items = [a, b].filter(Boolean).map(([i, size, quantity]) => orderItem(db.products[i], size, quantity));
    db.orders.push(makeOrder(sara.id, items, status, daysAgo(ago)));
  }
}

export function orderItem(product, size, quantity) {
  return { product: product.id, name: product.name, color: product.color, size, imageUrl: product.imageUrl, unitPriceCents: product.priceCents, quantity };
}

export function makeOrder(userId, items, status = "PENDING", createdAt = new Date().toISOString(), address) {
  db.orderCounter += 1;
  return {
    id: id(), number: `DRZ-${1000 + db.orderCounter}`, user: userId, items,
    shippingAddress: address || { fullName: "Sara Ali", phone: "+20 100 000 0000", city: "Cairo", street: "12 Test Street" },
    totalCents: items.reduce((s, i) => s + i.unitPriceCents * i.quantity, 0),
    status, createdAt, updatedAt: createdAt,
  };
}

export const newId = id;
resetDb();
