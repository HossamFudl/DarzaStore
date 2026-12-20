// src/seed.js
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./db/connect");
const { User } = require("./modules/users/users.model");
const Category = require("./modules/categories/categories.model");
const { env } = require("./config/env");
const { Product } = require("./modules/products/products.model");

// name, color, price in cents, image, description, stock for each size
const CATALOG = {
  "T-shirts": [
    [
      "Oversized Tee",
      "White",
      2500,
      "oversized-tee",
      "A heavy cotton T-shirt with a loose, boxy cut.",
      { S: 12, M: 20, L: 18, XL: 8 },
    ],
    [
      "Striped Tee",
      "Red and white",
      2900,
      "striped-tee",
      "Soft cotton with woven stripes and a regular fit.",
      { S: 10, M: 14, L: 3, XL: 0 },
    ],
  ],
  Hoodies: [
    [
      "Everyday Hoodie",
      "Charcoal",
      5900,
      "everyday-hoodie",
      "Brushed inside, with a double-layer hood and no drawstring.",
      { S: 6, M: 12, L: 12, XL: 6, XXL: 2 },
    ],
    [
      "Half-Zip Sweatshirt",
      "Sky blue",
      5400,
      "half-zip",
      "A mid-weight sweatshirt with a short metal zip.",
      { XS: 4, S: 8, M: 8, L: 5 },
    ],
  ],
  Outerwear: [
    [
      "Work Jacket",
      "Olive",
      8900,
      "work-jacket",
      "A cotton canvas jacket with three deep pockets.",
      { M: 7, L: 9, XL: 4 },
    ],
  ],
  Trousers: [
    [
      "Wide-Leg Jeans",
      "Indigo",
      6900,
      "wide-leg-jeans",
      "Rigid denim with a high waist and a straight, wide leg.",
      { S: 9, M: 11, L: 7 },
    ],
  ],
  Accessories: [
    [
      "Stitch Cap",
      "Red",
      1900,
      "stitch-cap",
      "A washed cotton cap with the Darza stitch on the front.",
      { "ONE SIZE": 40 },
    ],
    [
      "Canvas Tote",
      "Natural",
      1500,
      "canvas-tote",
      "A thick canvas bag with long handles.",
      { "ONE SIZE": 0 },
    ],
  ],
};

async function seedAdmin() {
  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (!email || !password)
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  if (await User.exists({ email: email.toLowerCase() })) return;
  await User.create({
    name: "Admin",
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "ADMIN",
  });
}

async function seedCatalog() {
  if (await Product.exists({})) return;
  for (const [categoryName, products] of Object.entries(CATALOG)) {
    const category =
      (await Category.findOne({ name: categoryName })) ||
      (await Category.create({ name: categoryName }));
    await Product.create(
      products.map(([name, color, priceCents, image, description, stock]) => ({
        name,
        color,
        priceCents,
        description,
        imageUrl: `/products/${image}.svg`,
        category: category.id,
        sizes: Object.entries(stock).map(([size, count]) => ({
          size,
          stock: count,
        })),
      })),
    );
  }
}

async function seed() {
  try {
    await connectDB(env.MONGODB_URI);
    await seedAdmin();
    await seedCatalog();
    console.log("Seed finished");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
