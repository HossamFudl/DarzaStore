const { AppError } = require("../utils/AppError");

const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role)
    throw new AppError(403, "You are not allowed to do this");
  next();
};
module.exports = { requireRole };
