const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ProductImage = sequelize.define(
  'ProductImage',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    enabled: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    path: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
  },
  {
    tableName: 'product_images',
    underscored: true,
    timestamps: true,
  }
);

module.exports = ProductImage;
