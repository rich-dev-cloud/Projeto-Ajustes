const express = require("express");
const router = express.Router();

const authController = require("../controllers/auth.controller");
const { authMiddleware } = require("../middlewares/authMiddleware");

router.post("/registrar", authController.registrar);
router.post("/login", authController.login);
router.get("/me", authMiddleware, authController.perfil);

module.exports = router;
