const mongoose = require("mongoose");
const { modelOptions } = require("../../db/modelOptions");
const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    name: { type: String, required: true, minLength: 2, maxLength: 50 },
  },
  modelOptions,
);

categorySchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);

const Category = mongoose.model("Category", categorySchema);
module.exports = Category;
