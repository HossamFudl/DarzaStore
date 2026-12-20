const express = require("express");
const { authControllers: c } = require("./auth.controllers");
const { validate } = require("../../middlewares/validate");
const { loginBody, registerBody } = require("./auth.validation");
const { requireAuth } = require("../../middlewares/requireAuth");
const { authLimiter } = require("../../middlewares/authLimiter");

const router = express.Router();

router.post("/register", authLimiter, validate(registerBody), c.register);
router.post("/login", authLimiter, validate(loginBody), c.login);
router.post("/logout", c.logout);
router.get("/me", requireAuth, c.me);

module.exports = router;
