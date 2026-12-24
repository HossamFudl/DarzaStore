const { ordersService } = require("./orders.service");
const { buildInvoice } = require("./orders.invoice");

const ordersController = {
  create: async (req, res) => {
    res.status(201).json(await ordersService.create(req.user._id, req.valid.body));
  },
  listMine: async (req, res) => {
    res.json(await ordersService.listMine(req.user._id, req.valid.query));
  },
  listAll: async (req, res) => {
    res.json(await ordersService.listAll(req.valid.query));
  },
  stats: async (req, res) => {
    res.json(await ordersService.stats());
  },
  getById: async (req, res) => {
    res.json(await ordersService.getById(req.valid.params.id, req.user));
  },
  updateStatus: async (req, res) => {
    const { id } = req.valid.params;
    res.json(await ordersService.updateStatus(id, req.valid.body.status));
  },
  // getById also checks the order is the user's own, unless they are an admin
  invoice: async (req, res) => {
    const order = await ordersService.getById(req.valid.params.id, req.user);
    const pdf = await buildInvoice(order);
    res
      .set("Cache-Control", "private, no-store") // the status on it can change
      .type("pdf")
      .attachment(`invoice-${order.number}.pdf`)
      .send(pdf);
  },
};

module.exports = { ordersController };
