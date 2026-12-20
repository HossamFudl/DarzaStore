const { authService } = require("./auth.service");
const { env } = require("../../config/env");

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/api",
};

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

const sendUser = (res, status, user) => {
  res.cookie("token", authService.signToken(user), {
    ...cookieOptions,
    maxAge: SEVEN_DAYS,
  });
  res.status(status).json(user);
};

const authControllers = {
  register: async (req, res) => {
    sendUser(res, 201, await authService.register(req.valid.body));
  },
  login: async (req, res) => {
    sendUser(res, 200, await authService.login(req.valid.body));
  },
  logout: (req, res) => {
    res.clearCookie("token", { ...cookieOptions });
    res.status(204).end();
  },
  me: (req, res) => {
    res.json(req.user);
  },
};

module.exports = { authControllers };
