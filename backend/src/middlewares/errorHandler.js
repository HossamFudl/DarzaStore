const { AppError } = require("../utils/AppError");
const { env } = require("../config/env");

// body-parser and other http-errors set `type` for known request problems
const BODY_ERRORS = {
  "entity.too.large": [413, "The request body is too large"],
  "entity.parse.failed": [400, "The body is not valid JSON"],
  "entity.verify.failed": [400, "The request body could not be verified"],
  "request.aborted": [400, "The request was aborted"],
  "request.size.invalid": [400, "The request size does not match its length"],
  "encoding.unsupported": [415, "The content encoding is not supported"],
  "charset.unsupported": [415, "The charset is not supported"],
  "stream.encoding.set": [400, "The request could not be read"],
};

const send = (res, status, error, details) =>
  res.status(status).json(details ? { error, details } : { error });

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  // Errors we throw on purpose
  if (err instanceof AppError) {
    return send(res, err.status, err.message, err.details);
  }

  // Request body problems
  if (BODY_ERRORS[err.type]) {
    const [status, message] = BODY_ERRORS[err.type];
    return send(res, status, message);
  }

  // zod, if a schema is parsed directly instead of through validate()
  if (err.name === "ZodError" && Array.isArray(err.issues)) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return send(res, 400, "Validation failed", details);
  }

  // Mongoose / MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "value";
    return send(res, 409, `This ${field} already exists`);
  }
  if (err.name === "ValidationError" && err.errors) {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return send(res, 400, "Validation failed", details);
  }
  if (err.name === "CastError") {
    return send(res, 400, `Invalid ${err.path}`);
  }
  if (err.name === "DocumentNotFoundError") {
    return send(res, 404, "Not found");
  }
  if (err.name === "VersionError") {
    return send(res, 409, "This record was changed by someone else, try again");
  }
  if (
    err.name === "MongooseServerSelectionError" ||
    err.name === "MongoNetworkError" ||
    err.name === "MongoNetworkTimeoutError" ||
    err.name === "MongoServerSelectionError"
  ) {
    console.error(err);
    return send(res, 503, "The database is unavailable, try again shortly");
  }

  // Auth tokens
  if (err.name === "TokenExpiredError") {
    return send(res, 401, "Your session has expired, please log in again");
  }
  if (err.name === "JsonWebTokenError" || err.name === "NotBeforeError") {
    return send(res, 401, "Invalid token");
  }

  // Any other error that already carries a client-error status
  const status = err.status || err.statusCode;
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return send(res, status, err.expose === false ? "Bad request" : err.message);
  }

  // Everything else is a bug on our side
  console.error(`${req.method} ${req.originalUrl}`, err);
  const body = { error: "Something went wrong" };
  if (env.NODE_ENV !== "production") body.stack = err.stack;
  res.status(500).json(body);
};

module.exports = { errorHandler };
