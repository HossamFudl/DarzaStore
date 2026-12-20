// src/middlewares/validate.js
const { AppError } = require("../utils/AppError");

const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw new AppError(400, "Validation failed", details);
  }
  req.valid = { ...req.valid, [source]: result.data };
  next();
};

module.exports = { validate };