const { rateLimit } = require("express-rate-limit");
const { env } = require("../config/env");

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { error: "Too many attempts. Try again in 15 minutes" },
  skip: () => env.NODE_ENV === "test",
});

module.exports = { authLimiter };
