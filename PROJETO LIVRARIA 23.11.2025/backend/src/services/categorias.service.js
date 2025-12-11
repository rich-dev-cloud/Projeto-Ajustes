const db = require("../config/db");

async function listarCategorias() {
  const result = await db.query(
    "SELECT id, nome, criado_em FROM categorias ORDER BY nome ASC"
  );
  return result.rows;
}

async function criarCategoria({ nome }) {
  const exists = await db.query(
    "SELECT id FROM categorias WHERE nome ILIKE $1",
    [nome]
  );
  if (exists.rows.length > 0) {
    const error = new Error("Já existe uma categoria com este nome.");
    error.statusCode = 400;
    throw error;
  }

  const result = await db.query(
    "INSERT INTO categorias (nome) VALUES ($1) RETURNING id, nome, criado_em",
    [nome]
  );
  return result.rows[0];
}

async function atualizarCategoria(id, { nome }) {
  const result = await db.query(
    "UPDATE categorias SET nome = $1 WHERE id = $2 RETURNING id, nome, criado_em",
    [nome, id]
  );
  if (result.rows.length === 0) {
    const error = new Error("Categoria não encontrada");
    error.statusCode = 404;
    throw error;
  }
  return result.rows[0];
}

async function removerCategoria(id) {
  const result = await db.query(
    "DELETE FROM categorias WHERE id = $1 RETURNING id",
    [id]
  );
  if (result.rows.length === 0) {
    const error = new Error("Categoria não encontrada");
    error.statusCode = 404;
    throw error;
  }
  return true;
}

module.exports = {
  listarCategorias,
  criarCategoria,
  atualizarCategoria,
  removerCategoria,
};
