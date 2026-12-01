const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ProductOption = sequelize.define(
  'ProductOption',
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
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    shape: {
      type: DataTypes.ENUM('square', 'circle'),
      allowNull: false,
      defaultValue: 'square',
    },
    radius: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    type: {
      type: DataTypes.ENUM('text', 'color'),
      allowNull: false,
      defaultValue: 'text',
    },
    values: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
  },
  {
    tableName: 'product_options',
    underscored: true,
    timestamps: true,
  }
);

module.exports = ProductOption;
