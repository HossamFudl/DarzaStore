const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { env } = require("./config/env");
const notFound = require("./middlewares/notFound");
const { errorHandler } = require("./middlewares/errorHandler");

const categoryRoutes = require("./modules/categories/categories.routes");
const productRoutes = require("./modules/products/products.routes");
const authRoutes = require("./modules/auth/auth.routes");
const orderRoutes = require("./modules/orders/orders.routes");

const app = express();

app.use((req, res, next) => {
  console.log(req.method, req.originalUrl);
  next();
});

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.use("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
