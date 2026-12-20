const User = require("../users/users.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { env } = require("../../config/env");
const AppError = require("../../utils/AppError");

const authService = {
  register: async ({ name, email, password }) => {
    const exist = await User.exists({ email });
    if (exist) {
      throw new AppError(409, "This email already exist");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
    });
    return user;
  },
};

module.exports = { authService };
