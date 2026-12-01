const request = require('supertest');
const app = require('../app');
const { sequelize } = require('../models');

let authToken = '';
let createdUserId = null;
let createdCategoryId = null;
let createdProductId = null;

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('Digital Store API - Testes de Integração', () => {
  test('GET /health deve retornar status 200', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /v1/user deve cadastrar um usuário e omitir a senha no retorno', async () => {
    const res = await request(app).post('/v1/user').send({
      firstname: 'Lucas',
      surname: 'Ferreira',
      email: 'lucas@exemplo.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.email).toBe('lucas@exemplo.com');
    expect(res.body.password).toBeUndefined();
    createdUserId = res.body.id;
  });

  test('POST /v1/user deve retornar 409 ao tentar cadastrar e-mail duplicado', async () => {
    const res = await request(app).post('/v1/user').send({
      firstname: 'Lucas',
      surname: 'Ferreira',
      email: 'lucas@exemplo.com',
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });

    expect(res.status).toBe(409);
  });

  test('POST /v1/user/token deve autenticar e gerar um token JWT válido', async () => {
    const res = await request(app).post('/v1/user/token').send({
      email: 'lucas@exemplo.com',
      password: 'Password@123',
    });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    authToken = res.body.token;
  });

  test('POST /v1/category sem token deve retornar 401', async () => {
    const res = await request(app).post('/v1/category').send({
      name: 'Tênis',
      slug: 'tenis',
      use_in_menu: true,
    });

    expect(res.status).toBe(401);
  });

  test('POST /v1/category e GET /v1/category/search devem criar e listar categorias', async () => {
    const createRes = await request(app)
      .post('/v1/category')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Tênis',
        slug: 'tenis',
        use_in_menu: true,
      });

    expect(createRes.status).toBe(201);
    createdCategoryId = createRes.body.id;

    const searchRes = await request(app).get('/v1/category/search?use_in_menu=true');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.total).toBe(1);
    expect(searchRes.body.data[0].slug).toBe('tenis');
  });

  test('CRUD completo de /v1/product com imagens, opções e filtros de busca', async () => {
    const createRes = await request(app)
      .post('/v1/product')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        enabled: true,
        name: 'Tênis Nike Air Max',
        slug: 'tenis-nike-air-max',
        use_in_menu: true,
        stock: 15,
        description: 'Tênis com amortecimento reforçado.',
        price: 299.9,
        price_with_discount: 219.9,
        category_ids: [createdCategoryId],
        images: [{ content: '/product-image-1.png' }],
        options: [
          {
            title: 'Tamanho',
            shape: 'square',
            radius: 4,
            type: 'text',
            values: ['39', '40', '41'],
          },
        ],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.category_ids).toContain(createdCategoryId);
    expect(createRes.body.images).toHaveLength(1);
    expect(createRes.body.options).toHaveLength(1);
    createdProductId = createRes.body.id;

    const searchRes = await request(app).get(
      `/v1/product/search?match=Nike&category_ids=${createdCategoryId}&price-range=200-350`
    );
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.total).toBe(1);

    const updateRes = await request(app)
      .put(`/v1/product/${createdProductId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Tênis Nike Air Max SC',
        stock: 20,
      });
    expect(updateRes.status).toBe(204);

    const getRes = await request(app).get(`/v1/product/${createdProductId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.name).toBe('Tênis Nike Air Max SC');

    const deleteRes = await request(app)
      .delete(`/v1/product/${createdProductId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(deleteRes.status).toBe(204);
  });

  test('PUT e DELETE /v1/user/:id devem atualizar e remover o usuário autenticado', async () => {
    const updateRes = await request(app)
      .put(`/v1/user/${createdUserId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        firstname: 'Lucas',
        surname: 'Almeida',
        email: 'lucas@exemplo.com',
      });
    expect(updateRes.status).toBe(204);

    const deleteRes = await request(app)
      .delete(`/v1/user/${createdUserId}`)
      .set('Authorization', `Bearer ${authToken}`);
    expect(deleteRes.status).toBe(204);
  });
});
