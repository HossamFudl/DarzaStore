// src/utils/validation.js
const { z } = require("zod");

const objectId = z.string().regex(/^[0-9a-f]{24}$/i, "Invalid id");

const idParams = z.object({ id: objectId });

const pageFields = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
};

module.exports = { objectId, idParams, pageFields };