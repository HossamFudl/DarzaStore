const express = require("express");
const { validate } = require("../../middlewares/validate");
const { idParams } = require("../../utils/validation");
const { productController: c } = require("./products.controllers");
const {
  createProductBody,
  updateProductBody,
  listProductsQuery,
} = require("./products.validation");

const router = express.Router();

router.get("/", validate(listProductsQuery, "query"), c.list);
router.get("/:id", validate(idParams, "params"), c.getById);
router.post("/", validate(createProductBody), c.create);
router.patch(
  "/:id",
  validate(idParams, "params"),
  validate(updateProductBody),
  c.update,
);
router.delete("/:id", validate(idParams, "params"), c.remove);

module.exports = router;
