const { productService } = require("./products.service");

const productController = {
  list: async (req, res) => {
    const products = await productService.list(req.valid.query);
    res.json(products);
  },
};
