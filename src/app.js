const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');
const swaggerSpec = require('./docs/swagger');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Remove cabeçalho X-Powered-By e aplica proteções HTTP com Helmet
app.disable('x-powered-by');
app.use(helmet());

// Configuração de CORS voltada para a origem do front-end
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origem não permitida pela política de CORS.'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Limite de tamanho do corpo JSON para mitigar ataques de payload excessivo
app.use(express.json({ limit: '1mb' }));
app.use(apiLimiter);

// Verificação rápida de saúde da API
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'digital-store-api' });
});

// Documentação interativa Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rotas versionadas da API
app.use('/v1', routes);

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada.' });
});

// Tratamento centralizado de erros
app.use(errorHandler);

module.exports = app;
