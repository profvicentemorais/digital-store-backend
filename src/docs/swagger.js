const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Digital Store API',
    version: '1.0.0',
    description:
      'API RESTful de e-commerce desenvolvida em Node.js, Express e Sequelize seguindo a especificação do projeto back-end da Digital Store.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor local de desenvolvimento',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: {
          error: { type: 'string', example: 'Recurso não encontrado.' },
        },
      },
      UserInput: {
        type: 'object',
        required: ['firstname', 'surname', 'email', 'password', 'confirmPassword'],
        properties: {
          firstname: { type: 'string', example: 'Maria' },
          surname: { type: 'string', example: 'Silva' },
          email: { type: 'string', format: 'email', example: 'maria@exemplo.com' },
          password: { type: 'string', example: 'Senha@123' },
          confirmPassword: { type: 'string', example: 'Senha@123' },
        },
      },
      CategoryInput: {
        type: 'object',
        required: ['name', 'slug'],
        properties: {
          name: { type: 'string', example: 'Tênis' },
          slug: { type: 'string', example: 'tenis' },
          use_in_menu: { type: 'boolean', example: true },
        },
      },
      ProductInput: {
        type: 'object',
        required: ['name', 'slug', 'price', 'price_with_discount'],
        properties: {
          enabled: { type: 'boolean', example: true },
          name: { type: 'string', example: 'Tênis Nike Revolution 6' },
          slug: { type: 'string', example: 'tenis-nike-revolution-6' },
          use_in_menu: { type: 'boolean', example: true },
          stock: { type: 'integer', example: 20 },
          description: { type: 'string', example: 'Tênis esportivo leve e confortável.' },
          price: { type: 'number', example: 219.9 },
          price_with_discount: { type: 'number', example: 149.9 },
          category_ids: { type: 'array', items: { type: 'integer' }, example: [1] },
          images: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                content: { type: 'string', example: '/product-image-1.png' },
              },
            },
          },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', example: 'Tamanho' },
                shape: { type: 'string', enum: ['square', 'circle'], example: 'square' },
                radius: { type: 'integer', example: 4 },
                type: { type: 'string', enum: ['text', 'color'], example: 'text' },
                values: { type: 'array', items: { type: 'string' }, example: ['39', '40', '41'] },
              },
            },
          },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        tags: ['Sistema'],
        summary: 'Verifica o status da API',
        responses: {
          200: { description: 'API operacional' },
        },
      },
    },
    '/v1/user/token': {
      post: {
        tags: ['Usuários'],
        summary: 'Autentica o usuário e retorna um token JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'admin@digitalstore.com' },
                  password: { type: 'string', example: 'Digital@2026' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Token JWT gerado com sucesso' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Credenciais inválidas' },
        },
      },
    },
    '/v1/user': {
      post: {
        tags: ['Usuários'],
        summary: 'Cadastra um novo usuário',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserInput' },
            },
          },
        },
        responses: {
          201: { description: 'Usuário criado com sucesso' },
          400: { description: 'Dados inválidos' },
          409: { description: 'E-mail já cadastrado' },
        },
      },
    },
    '/v1/user/{id}': {
      get: {
        tags: ['Usuários'],
        summary: 'Consulta um usuário por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Usuário encontrado' },
          404: { description: 'Usuário não encontrado' },
        },
      },
      put: {
        tags: ['Usuários'],
        summary: 'Atualiza um usuário (requer JWT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          204: { description: 'Usuário atualizado' },
          401: { description: 'Não autorizado' },
          404: { description: 'Usuário não encontrado' },
        },
      },
      delete: {
        tags: ['Usuários'],
        summary: 'Remove um usuário (requer JWT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          204: { description: 'Usuário removido' },
          401: { description: 'Não autorizado' },
          404: { description: 'Usuário não encontrado' },
        },
      },
    },
    '/v1/category/search': {
      get: {
        tags: ['Categorias'],
        summary: 'Lista categorias com paginação e filtros',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'fields', in: 'query', schema: { type: 'string', example: 'name,slug' } },
          { name: 'use_in_menu', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: {
          200: { description: 'Lista paginada de categorias' },
        },
      },
    },
    '/v1/category/{id}': {
      get: {
        tags: ['Categorias'],
        summary: 'Consulta categoria por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Categoria encontrada' },
          404: { description: 'Categoria não encontrada' },
        },
      },
      put: {
        tags: ['Categorias'],
        summary: 'Atualiza categoria (requer JWT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CategoryInput' },
            },
          },
        },
        responses: {
          204: { description: 'Categoria atualizada' },
          401: { description: 'Não autorizado' },
          404: { description: 'Categoria não encontrada' },
        },
      },
      delete: {
        tags: ['Categorias'],
        summary: 'Remove categoria (requer JWT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          204: { description: 'Categoria removida' },
          401: { description: 'Não autorizado' },
          404: { description: 'Categoria não encontrada' },
        },
      },
    },
    '/v1/category': {
      post: {
        tags: ['Categorias'],
        summary: 'Cria uma nova categoria (requer JWT)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CategoryInput' },
            },
          },
        },
        responses: {
          201: { description: 'Categoria criada' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Não autorizado' },
        },
      },
    },
    '/v1/product/search': {
      get: {
        tags: ['Produtos'],
        summary: 'Busca avançada de produtos',
        parameters: [
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 12 } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'fields', in: 'query', schema: { type: 'string', example: 'name,price' } },
          { name: 'match', in: 'query', schema: { type: 'string', example: 'Nike' } },
          { name: 'category_ids', in: 'query', schema: { type: 'string', example: '1,2' } },
          { name: 'price-range', in: 'query', schema: { type: 'string', example: '100-300' } },
        ],
        responses: {
          200: { description: 'Lista paginada de produtos' },
        },
      },
    },
    '/v1/product/{id}': {
      get: {
        tags: ['Produtos'],
        summary: 'Consulta produto por ID',
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          200: { description: 'Produto encontrado' },
          404: { description: 'Produto não encontrado' },
        },
      },
      put: {
        tags: ['Produtos'],
        summary: 'Atualiza produto, imagens, opções e categorias (requer JWT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductInput' },
            },
          },
        },
        responses: {
          204: { description: 'Produto atualizado' },
          401: { description: 'Não autorizado' },
          404: { description: 'Produto não encontrado' },
        },
      },
      delete: {
        tags: ['Produtos'],
        summary: 'Remove produto (requer JWT)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: {
          204: { description: 'Produto removido' },
          401: { description: 'Não autorizado' },
          404: { description: 'Produto não encontrado' },
        },
      },
    },
    '/v1/product': {
      post: {
        tags: ['Produtos'],
        summary: 'Cadastra um novo produto (requer JWT)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ProductInput' },
            },
          },
        },
        responses: {
          201: { description: 'Produto criado' },
          400: { description: 'Dados inválidos' },
          401: { description: 'Não autorizado' },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
