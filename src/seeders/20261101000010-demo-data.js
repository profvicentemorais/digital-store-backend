'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const passwordHash = await bcrypt.hash('Digital@2026', 10);

    await queryInterface.bulkInsert('users', [
      {
        id: 1,
        firstname: 'Administrador',
        surname: 'Digital Store',
        email: 'admin@digitalstore.com',
        password: passwordHash,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('categories', [
      { id: 1, name: 'Tênis', slug: 'tenis', use_in_menu: true, created_at: now, updated_at: now },
      { id: 2, name: 'Camisetas', slug: 'camisetas', use_in_menu: true, created_at: now, updated_at: now },
      { id: 3, name: 'Calças', slug: 'calcas', use_in_menu: true, created_at: now, updated_at: now },
      { id: 4, name: 'Headphones', slug: 'headphones', use_in_menu: true, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('products', [
      {
        id: 1,
        enabled: true,
        name: 'Tênis Nike Revolution 6 Next Nature Masculino',
        slug: 'tenis-nike-revolution-6-next-nature',
        use_in_menu: true,
        stock: 25,
        description: 'Cabedal em tela respirável com entressola em espuma macia para amortecimento leve em corridas e caminhadas.',
        price: 219.0,
        price_with_discount: 149.9,
        created_at: now,
        updated_at: now,
      },
      {
        id: 2,
        enabled: true,
        name: 'K-Swiss V8 - Masculino',
        slug: 'k-swiss-v8-masculino',
        use_in_menu: true,
        stock: 18,
        description: 'Design clássico com recortes estruturados e palmilha anatômica de alta densidade.',
        price: 200.0,
        price_with_discount: 100.0,
        created_at: now,
        updated_at: now,
      },
      {
        id: 3,
        enabled: true,
        name: 'Adidas Ultraboost Light Corrida',
        slug: 'adidas-ultraboost-light-corrida',
        use_in_menu: true,
        stock: 12,
        description: 'Entressola responsiva com retorno de energia e solado em borracha de alta tração.',
        price: 389.9,
        price_with_discount: 299.9,
        created_at: now,
        updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert('product_categories', [
      { product_id: 1, category_id: 1 },
      { product_id: 2, category_id: 1 },
      { product_id: 3, category_id: 1 },
    ]);

    await queryInterface.bulkInsert('product_images', [
      { product_id: 1, enabled: true, path: '/product-image-1.png', created_at: now, updated_at: now },
      { product_id: 1, enabled: true, path: '/product-image-2.png', created_at: now, updated_at: now },
      { product_id: 2, enabled: true, path: '/product-image-2.png', created_at: now, updated_at: now },
      { product_id: 3, enabled: true, path: '/product-image-3.png', created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert('product_options', [
      {
        product_id: 1,
        title: 'Tamanho',
        shape: 'square',
        radius: 4,
        type: 'text',
        values: '39,40,41,42,43',
        created_at: now,
        updated_at: now,
      },
      {
        product_id: 1,
        title: 'Cor',
        shape: 'circle',
        radius: 0,
        type: 'color',
        values: '#6FEEFF,#FF6969,#5E5E5E,#6D70B7',
        created_at: now,
        updated_at: now,
      },
      {
        product_id: 2,
        title: 'Tamanho',
        shape: 'square',
        radius: 4,
        type: 'text',
        values: '38,39,40,41,42',
        created_at: now,
        updated_at: now,
      },
      {
        product_id: 3,
        title: 'Tamanho',
        shape: 'square',
        radius: 4,
        type: 'text',
        values: '37,38,39,40,41,42',
        created_at: now,
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('product_options', null, {});
    await queryInterface.bulkDelete('product_images', null, {});
    await queryInterface.bulkDelete('product_categories', null, {});
    await queryInterface.bulkDelete('products', null, {});
    await queryInterface.bulkDelete('categories', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
