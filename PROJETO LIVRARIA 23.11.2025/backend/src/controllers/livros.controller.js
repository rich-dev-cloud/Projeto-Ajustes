const livrosService = require("../services/livros.service");

async function listar(req, res, next) {
  try {
    const { q, categoriaId } = req.query;
    const livros = await livrosService.listarLivros({
      busca: q || null,
      categoriaId: categoriaId || null,
    });
    res.json({ error: false, livros });
  } catch (error) {
    next(error);
  }
}

async function buscar(req, res, next) {
  try {
    const { id } = req.params;
    const livro = await livrosService.buscarPorId(id);
    res.json({ error: false, livro });
  } catch (error) {
    next(error);
  }
}

async function criar(req, res, next) {
  try {
    const { titulo, autor, descricao, preco, estoque, categoria_id, imagem_url } = req.body;

    if (!titulo || !autor || preco == null || estoque == null) {
      const err = new Error("Título, autor, preço e estoque são obrigatórios.");
      err.statusCode = 400;
      throw err;
    }

    const livro = await livrosService.criarLivro({
      titulo,
      autor,
      descricao,
      preco,
      estoque,
      categoria_id,
      imagem_url,
    });

    res.status(201).json({ error: false, livro });
  } catch (error) {
    next(error);
  }
}

async function atualizar(req, res, next) {
  try {
    const { id } = req.params;
    const { titulo, autor, descricao, preco, estoque, categoria_id, imagem_url } = req.body;

    if (!titulo || !autor || preco == null || estoque == null) {
      const err = new Error("Título, autor, preço e estoque são obrigatórios.");
      err.statusCode = 400;
      throw err;
    }

    const livro = await livrosService.atualizarLivro(id, {
      titulo,
      autor,
      descricao,
      preco,
      estoque,
      categoria_id,
      imagem_url,
    });

    res.json({ error: false, livro });
  } catch (error) {
    next(error);
  }
}

async function remover(req, res, next) {
  try {
    const { id } = req.params;
    await livrosService.removerLivro(id);
    res.json({ error: false, message: "Livro removido com sucesso" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listar,
  buscar,
  criar,
  atualizar,
  remover,
};
