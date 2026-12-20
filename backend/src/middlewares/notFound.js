const { AppError } = require("../utils/AppError");

const notFound = (req) => {
  throw new AppError(404, `${req.method} ${req.path} not found`);
};

module.exports = notFound;
