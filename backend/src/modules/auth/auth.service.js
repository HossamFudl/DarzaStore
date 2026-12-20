const { User } = require("../users/users.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { env } = require("../../config/env");
const { AppError } = require("../../utils/AppError");

const authService = {
  register: async ({ name, email, password }) => {
    const exist = await User.exists({ email });
    if (exist) {
      throw new AppError(409, "This email already exists");
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
    });
    return user;
  },
  login: async ({ email, password }) => {
    const user = await User.findOne({ email }).select("+passwordHash");
    const passwordRight =
      user && (await bcrypt.compare(password, user.passwordHash));
    if (!passwordRight) {
      throw new AppError(401, "Invalid email or password");
    }
    return user;
  },
  signToken: (user) => {
    const token = jwt.sign({ userId: user.id }, env.JWT_SECRET, {
      expiresIn: "7d",
    });
    return token;
  },
};

module.exports = { authService };
