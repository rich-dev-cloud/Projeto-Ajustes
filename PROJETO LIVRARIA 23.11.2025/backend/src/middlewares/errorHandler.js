function errorHandler(err, req, res, next) {
  console.error("[Livraria][Erro]", err);

  const status = err.statusCode || 500;
  const message = err.message || "Erro interno no servidor";

  res.status(status).json({
    error: true,
    message,
    details: err.details || null,
  });
}

module.exports = errorHandler;
