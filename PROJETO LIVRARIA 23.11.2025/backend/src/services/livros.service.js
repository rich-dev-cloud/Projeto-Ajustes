const db = require("../config/db");

async function listarLivros({ busca, categoriaId }) {
  let query = `
    SELECT l.id, l.titulo, l.autor, l.descricao, l.preco, l.estoque,
           l.imagem_url, l.categoria_id,
           c.nome as categoria_nome
    FROM livros l
    LEFT JOIN categorias c ON c.id = l.categoria_id
  `;
  const params = [];
  const whereClauses = [];

  if (busca) {
    params.push(`%${busca}%`);
    whereClauses.push(`(l.titulo ILIKE $${params.length} OR l.autor ILIKE $${params.length})`);
  }

  if (categoriaId) {
    params.push(categoriaId);
    whereClauses.push(`l.categoria_id = $${params.length}`);
  }

  if (whereClauses.length > 0) {
    query += " WHERE " + whereClauses.join(" AND ");
  }

  query += " ORDER BY l.titulo ASC";

  const result = await db.query(query, params);
  return result.rows;
}

async function buscarPorId(id) {
  const result = await db.query(
    `
    SELECT l.id, l.titulo, l.autor, l.descricao, l.preco, l.estoque,
           l.imagem_url, l.categoria_id,
           c.nome as categoria_nome
    FROM livros l
    LEFT JOIN categorias c ON c.id = l.categoria_id
    WHERE l.id = $1
    `,
    [id]
  );
  if (result.rows.length === 0) {
    const error = new Error("Livro não encontrado");
    error.statusCode = 404;
    throw error;
  }
  return result.rows[0];
}

async function criarLivro({ titulo, autor, descricao, preco, estoque, categoria_id, imagem_url }) {
  const result = await db.query(
    `
    INSERT INTO livros (titulo, autor, descricao, preco, estoque, categoria_id, imagem_url)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING id, titulo, autor, descricao, preco, estoque, categoria_id, imagem_url, criado_em
    `,
    [titulo, autor, descricao || "", preco, estoque, categoria_id || null, imagem_url || null]
  );
  return result.rows[0];
}

async function atualizarLivro(id, { titulo, autor, descricao, preco, estoque, categoria_id, imagem_url }) {
  const result = await db.query(
    `
    UPDATE livros
       SET titulo = $1,
           autor = $2,
           descricao = $3,
           preco = $4,
           estoque = $5,
           categoria_id = $6,
           imagem_url = $7,
           atualizado_em = NOW()
     WHERE id = $8
     RETURNING id, titulo, autor, descricao, preco, estoque, categoria_id, imagem_url, criado_em, atualizado_em
    `,
    [titulo, autor, descricao || "", preco, estoque, categoria_id || null, imagem_url || null, id]
  );
  if (result.rows.length === 0) {
    const error = new Error("Livro não encontrado");
    error.statusCode = 404;
    throw error;
  }
  return result.rows[0];
}

async function removerLivro(id) {
  const result = await db.query(
    "DELETE FROM livros WHERE id = $1 RETURNING id",
    [id]
  );
  if (result.rows.length === 0) {
    const error = new Error("Livro não encontrado");
    error.statusCode = 404;
    throw error;
  }
  return true;
}

module.exports = {
  listarLivros,
  buscarPorId,
  criarLivro,
  atualizarLivro,
  removerLivro,
};
