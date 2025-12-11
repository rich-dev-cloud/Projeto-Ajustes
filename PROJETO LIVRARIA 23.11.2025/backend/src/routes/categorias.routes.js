const express = require("express");
const router = express.Router();

const categoriasController = require("../controllers/categorias.controller");
const { authMiddleware, adminOnly } = require("../middlewares/authMiddleware");

router.get("/", categoriasController.listar);
router.post("/", authMiddleware, adminOnly, categoriasController.criar);
router.put("/:id", authMiddleware, adminOnly, categoriasController.atualizar);
router.delete("/:id", authMiddleware, adminOnly, categoriasController.remover);

module.exports = router;
