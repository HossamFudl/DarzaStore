const { z } = require("zod");
const { objectId, pageFields } = require("../../utils/validation");
const { SIZES } = require("./products.model");

const size = z.enum(SIZES);

const fields = {
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().min(1, "Description is required").max(2000),
  color: z.string().trim().min(2).max(30),
  priceCents: z.number().int().min(1).max(100_000_000),
  imageUrl: z
    .string()
    .trim()
    .regex(/^(https:\/\/|\/(?!\/))/, "Must start with https:// or /"),
  category: objectId,
  sizes: z
    .array(z.object({ size, stock: z.number().int().min(0).max(100_000) }))
    .min(1)
    .refine(
      (list) => new Set(list.map((s) => s.size)).size === list.length,
      "Each size can appear only once",
    ),
};

const createProductBody = z.object(fields);

const updateProductBody = z
  .object(fields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Send at least one field");

const listProductsQuery = z.object({
  ...pageFields,
  search: z.string().trim().max(100).optional(),
  category: objectId.optional(),
  size: size.optional(),
  sort: z.enum(["newest", "price", "-price", "name"]).default("newest"),
});

module.exports = { createProductBody, updateProductBody, listProductsQuery };
