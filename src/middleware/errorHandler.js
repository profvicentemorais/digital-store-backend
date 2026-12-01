function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.isOperational && err.statusCode) {
    return res.status(err.statusCode).json({
      error: err.message,
    });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Corpo da requisição JSON inválido.',
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      error: 'Já existe um registro com um dos valores únicos informados.',
    });
  }

  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      error: 'Dados inválidos enviados na requisição.',
    });
  }

  // Em produção não expomos detalhes internos nem stack trace
  const response = {
    error: 'Erro interno do servidor.',
  };

  if (process.env.NODE_ENV === 'development') {
    response.details = err.message;
  }

  return res.status(500).json(response);
}

module.exports = errorHandler;
