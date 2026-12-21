const { z } = require("zod");
const { objectId, pageFields } = require("../../utils/validation");
const { SIZES } = require("../products/products.model");
const { ORDER_STATUSES } = require("./order.model");

const createOrderBody = z.object({
  items: z
    .array(
      z.object({
        product: objectId,
        size: z.enum(SIZES),
        quantity: z.number().int().min(1).max(20),
      }),
    )
    .min(1)
    .max(30)
    .refine(
      (items) =>
        new Set(items.map((i) => `${i.product.toLowerCase()} ${i.size}`))
          .size === items.length,
      "Each product and size can appear only once",
    ),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2).max(100),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9 ]{7,20}$/, "Invalid phone number"),
    city: z.string().trim().min(2).max(60),
    street: z.string().trim().min(5).max(200),
  }),
});

const listOrdersQuery = z.object({
  ...pageFields,
  status: z.enum(ORDER_STATUSES).optional(),
});

const listAllOrdersQuery = listOrdersQuery.extend({
  search: z.string().trim().max(20).optional(), // an order number, or part of one
});

const updateStatusBody = z.object({ status: z.enum(ORDER_STATUSES) });

module.exports = {
  createOrderBody,
  listOrdersQuery,
  listAllOrdersQuery,
  updateStatusBody,
};
