const { z } = require("zod");

const categoryBody = z.object({ name: z.string().trim().min(2).max(50) });

module.exports = { categoryBody };
