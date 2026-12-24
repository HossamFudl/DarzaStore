const express = require("express");
const { requireAuth } = require("../../middlewares/requireAuth");
const { requireRole } = require("../../middlewares/requireRole");
const { validate } = require("../../middlewares/validate");
const { idParams } = require("../../utils/validation");
const { ordersController: c } = require("./orders.controllers");
const {
  createOrderBody,
  listOrdersQuery,
  listAllOrdersQuery,
  updateStatusBody,
} = require("./orders.validation");

const router = express.Router();
const adminOnly = [requireAuth, requireRole("ADMIN")];
const byId = validate(idParams, "params");

router.post("/", requireAuth, validate(createOrderBody), c.create);
router.get("/mine", requireAuth, validate(listOrdersQuery, "query"), c.listMine);
router.get("/", adminOnly, validate(listAllOrdersQuery, "query"), c.listAll);
router.get("/stats", adminOnly, c.stats); // before /:id, so "stats" is not taken for an id
router.get("/:id", requireAuth, byId, c.getById);
router.get("/:id/invoice", requireAuth, byId, c.invoice);
router.patch(
  "/:id/status",
  adminOnly,
  byId,
  validate(updateStatusBody),
  c.updateStatus,
);

module.exports = router;
