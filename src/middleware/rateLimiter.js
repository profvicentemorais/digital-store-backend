const rateLimit = require('express-rate-limit');

const isTestEnv = process.env.NODE_ENV === 'test';

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: {
    error: 'Muitas requisições deste endereço. Tente novamente em alguns minutos.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
  message: {
    error: 'Muitas tentativas de login. Aguarde alguns minutos antes de tentar novamente.',
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
};
