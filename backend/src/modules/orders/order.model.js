const mongoose = require("mongoose");
const { modelOptions } = require("../../db/modelOptions");
const { Schema } = mongoose;

const ORDER_STATUSES = ["PENDING", "PAID", "SHIPPED", "CANCELLED"];

const embedded = { _id: false, id: false };

const orderItemSchema = new Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    color: { type: String, required: true },
    size: { type: String, required: true },
    imageUrl: { type: String, default: "" },
    unitPriceCents: { type: Number, required: true, min: 1 },
    quantity: { type: Number, required: true, min: 1 },
  },
  embedded,
);

const addressSchema = new Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    street: { type: String, required: true },
  },
  embedded,
);

const orderSchema = new Schema(
  {
    number: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: { type: addressSchema, required: true },
    totalCents: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ORDER_STATUSES, default: "PENDING" },
  },
  modelOptions,
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

const Order = mongoose.model("Order", orderSchema);

module.exports = { ORDER_STATUSES, Order };
