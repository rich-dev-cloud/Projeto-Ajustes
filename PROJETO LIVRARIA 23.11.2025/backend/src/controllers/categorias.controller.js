const categoriasService = require("../services/categorias.service");

async function listar(req, res, next) {
  try {
    const categorias = await categoriasService.listarCategorias();
    res.json({ error: false, categorias });
  } catch (error) {
    next(error);
  }
}

async function criar(req, res, next) {
  try {
    const { nome } = req.body;
    if (!nome) {
      const err = new Error("Nome da categoria é obrigatório");
      err.statusCode = 400;
      throw err;
    }
    const categoria = await categoriasService.criarCategoria({ nome });
    res.status(201).json({ error: false, categoria });
  } catch (error) {
    next(error);
  }
}

async function atualizar(req, res, next) {
  try {
    const { nome } = req.body;
    const { id } = req.params;
    if (!nome) {
      const err = new Error("Nome da categoria é obrigatório");
      err.statusCode = 400;
      throw err;
    }

    const categoria = await categoriasService.atualizarCategoria(id, { nome });
    res.json({ error: false, categoria });
  } catch (error) {
    next(error);
  }
}

async function remover(req, res, next) {
  try {
    const { id } = req.params;
    await categoriasService.removerCategoria(id);
    res.json({ error: false, message: "Categoria removida com sucesso" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listar,
  criar,
  atualizar,
  remover,
};
