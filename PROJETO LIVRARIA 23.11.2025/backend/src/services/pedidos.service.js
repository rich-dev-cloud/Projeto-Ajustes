const db = require("../config/db");

async function criarPedido(usuarioId, itensPayload) {
  if (!Array.isArray(itensPayload) || itensPayload.length === 0) {
    const error = new Error("É necessário informar ao menos um item no pedido.");
    error.statusCode = 400;
    throw error;
  }

  const client = await db.pool.connect();

  try {
    await client.query("BEGIN");

    // Consulta todos os livros envolvidos
    const idsLivros = itensPayload.map((i) => i.livroId);
    const resultLivros = await client.query(
      "SELECT id, titulo, preco, estoque FROM livros WHERE id = ANY($1::int[])",
      [idsLivros]
    );

    if (resultLivros.rows.length !== idsLivros.length) {
      const error = new Error("Um ou mais livros informados não foram encontrados.");
      error.statusCode = 400;
      throw error;
    }

    // Monta itens com validação de estoque
    let total = 0;
    const itensCompletos = itensPayload.map((item) => {
      const livro = resultLivros.rows.find((l) => l.id === item.livroId);
      if (!livro) {
        const error = new Error(`Livro ID=${item.livroId} não encontrado.`);
        error.statusCode = 400;
        throw error;
      }
      if (item.quantidade <= 0) {
        const error = new Error(`Quantidade inválida para o livro ID=${item.livroId}.`);
        error.statusCode = 400;
        throw error;
      }
      if (livro.estoque < item.quantidade) {
        const error = new Error(`Estoque insuficiente para o livro "${livro.titulo}".`);
        error.statusCode = 400;
        throw error;
      }

      const subtotal = Number(livro.preco) * item.quantidade;
      total += subtotal;

      return {
        livroId: livro.id,
        quantidade: item.quantidade,
        precoUnitario: livro.preco,
      };
    });

    // Cria pedido
    const pedidoResult = await client.query(
      `
      INSERT INTO pedidos (usuario_id, status, total)
      VALUES ($1, 'pendente', $2)
      RETURNING id, usuario_id, status, total, criado_em, atualizado_em
      `,
      [usuarioId, total]
    );
    const pedido = pedidoResult.rows[0];

    // Cria itens_pedido e atualiza estoque
    for (const item of itensCompletos) {
      await client.query(
        `
        INSERT INTO itens_pedido (pedido_id, livro_id, quantidade, preco_unitario)
        VALUES ($1, $2, $3, $4)
        `,
        [pedido.id, item.livroId, item.quantidade, item.precoUnitario]
      );

      await client.query(
        `
        UPDATE livros
        SET estoque = estoque - $1
        WHERE id = $2
        `,
        [item.quantidade, item.livroId]
      );
    }

    await client.query("COMMIT");

    return pedido;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function listarPedidosUsuario(usuarioId) {
  const result = await db.query(
    `
    SELECT p.id, p.usuario_id, p.status, p.total, p.criado_em, p.atualizado_em
    FROM pedidos p
    WHERE p.usuario_id = $1
    ORDER BY p.criado_em DESC
    `,
    [usuarioId]
  );
  return result.rows;
}

async function listarTodosPedidos() {
  const result = await db.query(
    `
    SELECT p.id, p.usuario_id, u.nome as usuario_nome, u.email as usuario_email,
           p.status, p.total, p.criado_em, p.atualizado_em
    FROM pedidos p
    LEFT JOIN usuarios u ON u.id = p.usuario_id
    ORDER BY p.criado_em DESC
    `
  );
  return result.rows;
}

async function buscarPedidoPorId(pedidoId) {
  const pedidoResult = await db.query(
    `
    SELECT p.id, p.usuario_id, u.nome as usuario_nome, u.email as usuario_email,
           p.status, p.total, p.criado_em, p.atualizado_em
    FROM pedidos p
    LEFT JOIN usuarios u ON u.id = p.usuario_id
    WHERE p.id = $1
    `,
    [pedidoId]
  );
  if (pedidoResult.rows.length === 0) {
    const error = new Error("Pedido não encontrado");
    error.statusCode = 404;
    throw error;
  }

  const itensResult = await db.query(
    `
    SELECT ip.id, ip.livro_id, l.titulo, ip.quantidade, ip.preco_unitario
    FROM itens_pedido ip
    LEFT JOIN livros l ON l.id = ip.livro_id
    WHERE ip.pedido_id = $1
    `,
    [pedidoId]
  );

  return {
    pedido: pedidoResult.rows[0],
    itens: itensResult.rows,
  };
}

async function atualizarStatusPedido(pedidoId, novoStatus) {
  const result = await db.query(
    `
    UPDATE pedidos
       SET status = $1,
           atualizado_em = NOW()
     WHERE id = $2
     RETURNING id, usuario_id, status, total, criado_em, atualizado_em
    `,
    [novoStatus, pedidoId]
  );
  if (result.rows.length === 0) {
    const error = new Error("Pedido não encontrado");
    error.statusCode = 404;
    throw error;
  }
  return result.rows[0];
}

module.exports = {
  criarPedido,
  listarPedidosUsuario,
  listarTodosPedidos,
  buscarPedidoPorId,
  atualizarStatusPedido,
};
