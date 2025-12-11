const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

async function registrarUsuario({ nome, email, senha }) {
  const userExists = await db.query(
    "SELECT id FROM usuarios WHERE email = $1",
    [email]
  );

  if (userExists.rows.length > 0) {
    const error = new Error("Já existe um usuário cadastrado com este e-mail.");
    error.statusCode = 400;
    throw error;
  }

  const senhaHash = await bcrypt.hash(senha, 10);

  const result = await db.query(
    `INSERT INTO usuarios (nome, email, senha_hash, role)
     VALUES ($1, $2, $3, 'cliente')
     RETURNING id, nome, email, role, criado_em`,
    [nome, email, senhaHash]
  );

  return result.rows[0];
}

async function login({ email, senha }) {
  const result = await db.query(
    "SELECT id, nome, email, senha_hash, role FROM usuarios WHERE email = $1",
    [email]
  );

  if (result.rows.length === 0) {
    const error = new Error("Usuário ou senha inválidos");
    error.statusCode = 401;
    throw error;
  }

  const user = result.rows[0];
  const senhaConfere = await bcrypt.compare(senha, user.senha_hash);

  if (!senhaConfere) {
    const error = new Error("Usuário ou senha inválidos");
    error.statusCode = 401;
    throw error;
  }

  const token = jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET || "chave_teste",
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );

  return {
    token,
    usuario: {
      id: user.id,
      nome: user.nome,
      email: user.email,
      role: user.role,
    },
  };
}

async function buscarPerfil(usuarioId) {
  const result = await db.query(
    "SELECT id, nome, email, role, criado_em FROM usuarios WHERE id = $1",
    [usuarioId]
  );
  if (result.rows.length === 0) {
    const error = new Error("Usuário não encontrado");
    error.statusCode = 404;
    throw error;
  }
  return result.rows[0];
}

module.exports = {
  registrarUsuario,
  login,
  buscarPerfil,
};
