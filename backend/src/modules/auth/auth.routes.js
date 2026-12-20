const express = require("express");
const { authControllers: c } = require("./auth.controllers");
const { validate } = require("../../middlewares/validate");
const { loginBody, registerBody } = require("./auth.validation");

const router = express.Router();

router.post("/register", validate(registerBody), c.register);
router.post("/login", validate(loginBody), c.login);
router.post("/logout", c.logout);
router.get("/me", c.me);

module.exports = router