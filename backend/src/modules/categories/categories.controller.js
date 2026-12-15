const { categoryService } = require("./categories.service");

const categoryController = {
  list: async (req, res) => {
    const categories = await categoryService.list();
    res.json({ data: categories });
  },
  create: async (req, res) => {
    const data = req.valid.body;
    const category = await categoryService.create(req.valid.body);
    res.status(201).json(category);
  },
  update: async (req, res) => {
    const id = req.valid.params.id;
    const data = req.valid.body;
    const category = await categoryService.update(id, data);
    res.json(category);
  },
  async remove(req, res) {
    await categoryService.remove(req.valid.params.id);
    res.status(204).end();
  },
};

module.exports = { categoryController };
