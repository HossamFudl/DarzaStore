const { AppError } = require("../../utils/AppError");
const { escapeRegex, paginate } = require("../../utils/pagination");
const Category = require("../categories/categories.model");
const { Product } = require("./products.model");

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price: { priceCents: 1, _id: 1 },
  "-price": { priceCents: -1, _id: 1 },
  name: { name: 1, _id: 1 },
};

const withCategory = { path: "category", select: "name" };

async function assertCategoryExists(id) {
  if (!(await Category.exists({ _id: id })))
    throw new AppError(400, "This category does not exist");
}

const productService = {
  list({ page, limit, search, category, size, sort }) {
    const filter = {};
    if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
    if (category) filter.category = category;
    if (size) filter.sizes = { $elemMatch: { size, stock: { $gt: 0 } } };
    return paginate(Product, filter, {
      page,
      limit,
      sort: SORTS[sort],
      populate: [withCategory],
    });
  },
  async getById(id) {
    const product = await Product.findById(id).populate(withCategory);
    if (!product) throw new AppError(404, "Product not found");
    return product;
  },
  async create(data) {
    await assertCategoryExists(data.category);
    const product = await Product.create(data);
    return product.populate(withCategory);
  },
  async update(id, data) {
    if (data.category) await assertCategoryExists(data.category);

    const product = await Product.findById(id);
    if (!product) throw new AppError(404, "Product not found");
    product.set(data);
    await product.save();
    return product.populate(withCategory);
  },
  async remove(id) {
    const product = await Product.findByIdAndDelete(id);
    if (!product) throw new AppError(404, "Product not found");
  },
};

module.exports = { productService };
