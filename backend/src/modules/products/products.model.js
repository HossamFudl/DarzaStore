const mongoose = require("mongoose");
const { modelOptions } = require("../../db/modelOptions");
const { Schema } = mongoose;

const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "ONE SIZE"];

const wholeNumber = {
  validator: Number.isInteger,
  message: "{PATH} must be a whole number",
};

const sizeSchema = new Schema(
  {
    size: { type: String, enum: SIZES, required: true },
    stock: { type: Number, required: true, validate: wholeNumber, min: 0 },
  },
  { _id: false, id: false },
);

const uniqueSizes = {
  validator: (list) =>
    list.length > 0 && new Set(list.map((s) => s.size)).size === list.length,
  message: "Add at least one size, and each size only once",
};

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minLength: 2,
      maxLength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxLength: 2000,
      default: "",
    },
    color: { type: String, required: true, trim: true, maxLength: 30 },
    priceCents: { type: Number, required: true, validate: wholeNumber, min: 1 },
    imageUrl: { type: String, trim: true, default: "" },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    sizes: { type: [sizeSchema], validate: uniqueSizes },
  },
  modelOptions,
);

productSchema.index({ category: 1, priceCents: 1 });
productSchema.index({ createdAt: -1 });

const Product = mongoose.model("Product", productSchema);
module.exports = { SIZES, Product };
