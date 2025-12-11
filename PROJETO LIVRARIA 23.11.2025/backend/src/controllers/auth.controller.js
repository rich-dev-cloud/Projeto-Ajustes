const authService = require("../services/auth.service");

async function registrar(req, res, next) {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      const error = new Error("Nome, e-mail e senha são obrigatórios.");
      error.statusCode = 400;
      throw error;
    }

    const usuario = await authService.registrarUsuario({ nome, email, senha });
    res.status(201).json({ error: false, usuario });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      const error = new Error("E-mail e senha são obrigatórios.");
      error.statusCode = 400;
      throw error;
    }

    const data = await authService.login({ email, senha });
    res.json({ error: false, ...data });
  } catch (error) {
    next(error);
  }
}

async function perfil(req, res, next) {
  try {
    const usuario = await authService.buscarPerfil(req.user.id);
    res.json({ error: false, usuario });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  registrar,
  login,
  perfil,
};
