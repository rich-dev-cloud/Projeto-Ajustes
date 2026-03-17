/**
 * Testes do pedidos.service (TDD - Red-Green-Refactor)
 */

const db = require("../config/db");

jest.mock("../config/db");

const pedidosService = require("./pedidos.service");

describe("pedidos.service - criarPedido", () => {
  let mockClient;

  beforeEach(() => {
    jest.clearAllMocks();
    mockClient = {
      query: jest.fn(),
      release: jest.fn(),
    };
    db.pool.connect.mockResolvedValue(mockClient);
  });

  it("deve criar um pedido com sucesso", async () => {
    // Mock das consultas
    mockClient.query.mockResolvedValueOnce(); // BEGIN
    mockClient.query.mockResolvedValueOnce({
      // SELECT livros
      rows: [
        { id: 1, titulo: "Livro 1", preco: 20.0, estoque: 10 },
        { id: 2, titulo: "Livro 2", preco: 10.0, estoque: 5 },
      ],
    });
    mockClient.query.mockResolvedValueOnce({
      // INSERT pedido
      rows: [
        {
          id: 1,
          usuario_id: 1,
          status: "pendente",
          total: 50.0,
          criado_em: new Date(),
          atualizado_em: new Date(),
        },
      ],
    });
    mockClient.query.mockResolvedValueOnce(); // INSERT item1
    mockClient.query.mockResolvedValueOnce(); // UPDATE estoque1
    mockClient.query.mockResolvedValueOnce(); // INSERT item2
    mockClient.query.mockResolvedValueOnce(); // UPDATE estoque2
    mockClient.query.mockResolvedValueOnce(); // COMMIT

    const usuarioId = 1;
    const itensPayload = [
      { livroId: 1, quantidade: 2 },
      { livroId: 2, quantidade: 1 },
    ];

    const result = await pedidosService.criarPedido(usuarioId, itensPayload);

    expect(result).toEqual({
      id: 1,
      usuario_id: 1,
      status: "pendente",
      total: 50.0,
      criado_em: expect.any(Date),
      atualizado_em: expect.any(Date),
    });

    expect(db.pool.connect).toHaveBeenCalledTimes(1);
    expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
    expect(mockClient.query).toHaveBeenCalledWith(
      "SELECT id, titulo, preco, estoque FROM livros WHERE id = ANY($1::int[])",
      [[1, 2]],
    );
    expect(mockClient.query).toHaveBeenCalledWith(
      expect.stringContaining("INSERT INTO pedidos"),
      [1, 50.0],
    );
    expect(mockClient.release).toHaveBeenCalledTimes(1);
  });
});
