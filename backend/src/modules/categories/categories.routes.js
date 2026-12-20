const express = require("express");
const { requireAuth } = require("../../middlewares/requireAuth");
const { requireRole } = require("../../middlewares/requireRole");
const { validate } = require("../../middlewares/validate");
const { idParams } = require("../../utils/validation");
const { categoryController: c } = require("./categories.controller");
const { categoryBody } = require("./categories.validation");

const router = express.Router();
const adminOnly = [requireAuth, requireRole("ADMIN")];

router.get("/", c.list);
router.post("/", adminOnly, validate(categoryBody), c.create);
router.patch(
  "/:id",
  adminOnly,
  validate(idParams, "params"),
  validate(categoryBody),
  c.update,
);
router.delete("/:id", adminOnly, validate(idParams, "params"), c.remove);

module.exports = router;
