const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { User } = require("../modules/users/users.model");
const { AppError } = require("../utils/AppError");

const readUserId = (token) => {
  try {
    return jwt.verify(token, env.JWT_SECRET).userId;
  } catch {
    return null;
  }
};

const requireAuth = async (req, res, next) => {
  const userId = readUserId(req.cookies.token);
  const user = userId && (await User.findById(userId));
  if (!user) {
    throw new AppError(401, "Please log in");
  }
  req.user = user;
  next();
};

module.exports = { requireAuth };
