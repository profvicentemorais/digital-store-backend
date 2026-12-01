const sequelize = require('../config/sequelize');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');
const ProductImage = require('./ProductImage');
const ProductOption = require('./ProductOption');

// Relacionamento 1:N entre Produto e Imagens
Product.hasMany(ProductImage, {
  foreignKey: 'product_id',
  as: 'images',
  onDelete: 'CASCADE',
});
ProductImage.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

// Relacionamento 1:N entre Produto e Opções (tamanhos, cores)
Product.hasMany(ProductOption, {
  foreignKey: 'product_id',
  as: 'options',
  onDelete: 'CASCADE',
});
ProductOption.belongsTo(Product, {
  foreignKey: 'product_id',
  as: 'product',
});

// Relacionamento N:N entre Produto e Categorias
Product.belongsToMany(Category, {
  through: 'product_categories',
  foreignKey: 'product_id',
  otherKey: 'category_id',
  as: 'categories',
  timestamps: false,
});
Category.belongsToMany(Product, {
  through: 'product_categories',
  foreignKey: 'category_id',
  otherKey: 'product_id',
  as: 'products',
  timestamps: false,
});

module.exports = {
  sequelize,
  User,
  Category,
  Product,
  ProductImage,
  ProductOption,
};
