require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./src/routes/auth.routes");
const livrosRoutes = require("./src/routes/livros.routes");
const categoriasRoutes = require("./src/routes/categorias.routes");
const pedidosRoutes = require("./src/routes/pedidos.routes");

const errorHandler = require("./src/middlewares/errorHandler");

const app = express();

// Middlewares globais
app.use(cors());
app.use(express.json());

// Rotas
app.use("/api/auth", authRoutes);
app.use("/api/livros", livrosRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/pedidos", pedidosRoutes);

// Health check simples
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Backend Livraria rodando" });
});

// Middleware de erro (sempre por último)
app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`[Livraria] Servidor rodando na porta ${PORT}`);
});
