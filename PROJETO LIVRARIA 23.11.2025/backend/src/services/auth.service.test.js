/**
 * Testes do auth.service (TDD - Red-Green-Refactor)
 */

const db = require("../config/db");
const bcrypt = require("bcryptjs");

jest.mock("../config/db");
jest.mock("bcryptjs");

const authService = require("./auth.service");

describe("auth.service - registrarUsuario", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    bcrypt.hash.mockResolvedValue("hash_fake");
  });

  it("deve consultar se já existe usuário com o email usando parâmetro", async () => {
    db.query
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({
        rows: [{ id: 1, nome: "Maria", email: "maria@email.com", role: "cliente", criado_em: new Date() }],
      });

    await authService.registrarUsuario({
      nome: "Maria",
      email: "maria@email.com",
      senha: "senha123",
    });

    expect(db.query).toHaveBeenCalledWith(
      "SELECT id FROM usuarios WHERE email = $1",
      ["maria@email.com"]
    );
  });
});
