const pedidosService = require("../services/pedidos.service");

async function criar(req, res, next) {
  try {
    const { itens } = req.body;
    const usuarioId = req.user.id;

    const pedido = await pedidosService.criarPedido(usuarioId, itens);
    res.status(201).json({ error: false, pedido });
  } catch (error) {
    next(error);
  }
}

async function listarMeusPedidos(req, res, next) {
  try {
    const usuarioId = req.user.id;
    const pedidos = await pedidosService.listarPedidosUsuario(usuarioId);
    res.json({ error: false, pedidos });
  } catch (error) {
    next(error);
  }
}

async function listarTodos(req, res, next) {
  try {
    const pedidos = await pedidosService.listarTodosPedidos();
    res.json({ error: false, pedidos });
  } catch (error) {
    next(error);
  }
}

async function buscarPorId(req, res, next) {
  try {
    const { id } = req.params;
    const data = await pedidosService.buscarPedidoPorId(id);
    res.json({ error: false, ...data });
  } catch (error) {
    next(error);
  }
}

async function atualizarStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      const err = new Error("Status é obrigatório");
      err.statusCode = 400;
      throw err;
    }

    const pedido = await pedidosService.atualizarStatusPedido(id, status);
    res.json({ error: false, pedido });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  criar,
  listarMeusPedidos,
  listarTodos,
  buscarPorId,
  atualizarStatus,
};
