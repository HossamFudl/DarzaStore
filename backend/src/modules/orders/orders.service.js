const mongoose = require("mongoose");
const { AppError } = require("../../utils/AppError");
const { escapeRegex, paginate } = require("../../utils/pagination");
const { Product } = require("../products/products.model");
const { nextOrderNumber } = require("./counter.model");
const { Order } = require("./order.model");

const NEXT = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: [],
  CANCELLED: [],
};

const NEWEST = { createdAt: -1, _id: -1 };
const withUser = { path: "user", select: "name email" };

async function takeFromStock({ product: id, size, quantity }, session) {
  const product = await Product.findOneAndUpdate(
    { _id: id, sizes: { $elemMatch: { size, stock: { $gte: quantity } } } },
    { $inc: { "sizes.$.stock": -quantity } },
    { session, returnDocument: "after" },
  );
  if (product) return product;

  const existing = await Product.findById(id).session(session);
  if (!existing) throw new AppError(400, `Product ${id} does not exist`);
  const option = existing.sizes.find((s) => s.size === size);
  if (!option) throw new AppError(400, `${existing.name} has no size ${size}`);
  throw new AppError(
    409,
    `Not enough stock for ${existing.name}, size ${size} (${option.stock} left)`,
  );
}

const ordersService = {
  async create(userId, { items: wanted, shippingAddress }) {
    let order;
    await mongoose.connection.transaction(async (session) => {
      const items = [];
      let totalCents = 0;

      for (const line of wanted) {
        const product = await takeFromStock(line, session);
        items.push({
          product: product.id,
          name: product.name,
          color: product.color,
          size: line.size,
          imageUrl: product.imageUrl,
          unitPriceCents: product.priceCents,
          quantity: line.quantity,
        });
        totalCents += product.priceCents * line.quantity;
      }

      // With a session, create() needs an array and returns an array
      const number = await nextOrderNumber(session);
      [order] = await Order.create(
        [{ number, user: userId, items, shippingAddress, totalCents }],
        { session },
      );
    });
    return order;
  },

  listMine(userId, { page, limit, status }) {
    const filter = { user: userId, ...(status && { status }) };
    return paginate(Order, filter, { page, limit, sort: NEWEST });
  },

  listAll({ page, limit, status, search }) {
    const filter = { ...(status && { status }) };
    if (search) filter.number = { $regex: escapeRegex(search), $options: "i" };
    return paginate(Order, filter, {
      page,
      limit,
      sort: NEWEST,
      populate: [withUser],
    });
  },

  async getById(id, user) {
    const order = await Order.findById(id);
    const canSee =
      order && (user.role === "ADMIN" || order.user.equals(user._id));
    if (!canSee) throw new AppError(404, "Order not found");
    return order.populate(withUser);
  },

  async updateStatus(id, status) {
    let order;
    await mongoose.connection.transaction(async (session) => {
      order = await Order.findById(id).session(session);
      if (!order) throw new AppError(404, "Order not found");
      if (!NEXT[order.status].includes(status)) {
        throw new AppError(
          409,
          `An order can't go from ${order.status} to ${status}`,
        );
      }

      order.status = status;
      await order.save(); // the order remembers its session

      if (status === "CANCELLED") {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product, "sizes.size": item.size },
            { $inc: { "sizes.$.stock": item.quantity } },
            { session },
          );
        }
      }
    });
    return order.populate(withUser);
  },

  async stats() {
    const sold = { $match: { status: { $in: ["PAID", "SHIPPED"] } } };
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [byStatus, salesByDay, topProducts, revenue] = await Promise.all([
      Order.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { _id: 0, status: "$_id", count: 1 } },
        { $sort: { status: 1 } },
      ]),
      Order.aggregate([
        sold,
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenueCents: { $sum: "$totalCents" },
          },
        },
        { $project: { _id: 0, date: "$_id", revenueCents: 1 } },
        { $sort: { date: 1 } },
      ]),
      Order.aggregate([
        sold,
        { $unwind: "$items" }, // one document per item
        {
          $group: {
            _id: "$items.product",
            name: { $first: "$items.name" },
            sold: { $sum: "$items.quantity" },
          },
        },
        { $sort: { sold: -1, name: 1 } },
        { $limit: 5 },
        { $project: { _id: 0, id: "$_id", name: 1, sold: 1 } },
      ]),
      Order.aggregate([
        sold,
        { $group: { _id: null, total: { $sum: "$totalCents" } } },
      ]),
    ]);

    return {
      revenueCents: revenue[0]?.total ?? 0,
      ordersCount: byStatus.reduce((sum, s) => sum + s.count, 0),
      byStatus,
      salesByDay,
      topProducts,
    };
  },
};

module.exports = { ordersService };
