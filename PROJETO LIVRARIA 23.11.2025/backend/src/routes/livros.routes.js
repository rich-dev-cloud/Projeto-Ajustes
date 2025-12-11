const express = require("express");
const router = express.Router();

const livrosController = require("../controllers/livros.controller");
const { authMiddleware, adminOnly } = require("../middlewares/authMiddleware");

router.get("/", livrosController.listar);
router.get("/:id", livrosController.buscar);
router.post("/", authMiddleware, adminOnly, livrosController.criar);
router.put("/:id", authMiddleware, adminOnly, livrosController.atualizar);
router.delete("/:id", authMiddleware, adminOnly, livrosController.remover);

module.exports = router;
