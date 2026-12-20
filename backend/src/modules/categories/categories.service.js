const { Product } = require("../products/products.model");
const Category = require("./categories.model");
const { AppError } = require("../../utils/AppError");

const categoryService = {
  list() {
    return Category.find().sort({ name: 1 });
  },
  create(data) {
    return Category.create(data);
  },
  async update(id, data) {
    const category = await Category.findById(id);
    if (!category) throw new AppError(404, "Category not found");
    category.set(data);
    return category.save();
  },
  async remove(id) {
    if (await Product.exists({ category: id })) {
      throw new AppError(409, "Category still has products");
    }
    const category = await Category.findByIdAndDelete(id);
    if (!category) throw new AppError(404, "Category not found");
  },
};

module.exports = { categoryService };
