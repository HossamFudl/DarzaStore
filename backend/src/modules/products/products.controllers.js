const { productService } = require("./products.service");

const productController = {
  list: async (req, res) => {
    const products = await productService.list(req.valid.query);
    res.json(products);
  },
  getById: async (req, res) => {
    res.json(await productService.getById(req.valid.params.id));
  },
  create: async (req, res) => {
    res.status(201).json(await productService.create(req.valid.body));
  },
  update: async (req, res) => {
    res.json(await productService.update(req.valid.params.id, req.valid.body));
  },
  remove: async (req, res) => {
    await productService.remove(req.valid.params.id);
    res.status(204).end();
  },
};

module.exports = { productController };
