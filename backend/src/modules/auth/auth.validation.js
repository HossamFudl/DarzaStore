const { z } = require("zod");

const email = z.string().trim().toLowerCase().email();

const registerBody = z.object({
  name: z.string().trim().min(2).max(60),
  email,
  password: z
    .string()
    .min(8)
    .refine((p) => Buffer.byteLength(p) <= 72, "Password is too long"),
});

const loginBody = z.object({
  email,
  password: z.string().min(1),
});

module.exports = { registerBody, loginBody };
