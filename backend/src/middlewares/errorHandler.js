const AppError = require("../utils/AppError");

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return res
      .status(err.status)
      .json({ error: err.message, details: err.details });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "The request body is too large" });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "The body is not valid JSON" });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return res.status(409).json({ error: `This ${field} already exists` });
  }
  if (err.name === "ValidationError") {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({ error: "Validation failed", details });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid ${err.path}` });
  }

  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
};

module.exports = { errorHandler };
