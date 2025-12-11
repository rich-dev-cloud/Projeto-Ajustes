const express = require("express");
const router = express.Router();

const pedidosController = require("../controllers/pedidos.controller");
const { authMiddleware, adminOnly } = require("../middlewares/authMiddleware");

// Usuário logado cria pedido com itens
router.post("/", authMiddleware, pedidosController.criar);

// Usuário logado vê seus próprios pedidos
router.get("/meus", authMiddleware, pedidosController.listarMeusPedidos);

// Admin vê todos os pedidos
router.get("/", authMiddleware, adminOnly, pedidosController.listarTodos);

// Detalhes de um pedido específico
router.get("/:id", authMiddleware, pedidosController.buscarPorId);

// Admin atualiza status de um pedido
router.patch("/:id/status", authMiddleware, adminOnly, pedidosController.atualizarStatus);

module.exports = router;
