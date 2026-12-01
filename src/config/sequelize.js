const { Sequelize } = require('sequelize');
const dbConfig = require('./database');

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env] || dbConfig.development;

const sequelize =
  config.dialect === 'sqlite'
    ? new Sequelize({
        dialect: 'sqlite',
        storage: config.storage,
        logging: config.logging,
        define: config.define,
      })
    : new Sequelize(config.database, config.username, config.password, {
        host: config.host,
        port: config.port,
        dialect: config.dialect,
        logging: config.logging,
        define: config.define,
      });

module.exports = sequelize;
