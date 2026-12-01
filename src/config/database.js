require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'sqlite';

const buildConfig = (isTest = false) => {
  if (isTest) {
    return {
      dialect: 'sqlite',
      storage: ':memory:',
      logging: false,
      define: {
        timestamps: true,
        underscored: true,
      },
    };
  }

  if (dialect === 'mysql') {
    return {
      dialect: 'mysql',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      database: process.env.DB_NAME || 'digital_store',
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      logging: false,
      define: {
        timestamps: true,
        underscored: true,
      },
    };
  }

  return {
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || './database.sqlite',
    logging: false,
    define: {
      timestamps: true,
      underscored: true,
    },
  };
};

module.exports = {
  development: buildConfig(false),
  test: buildConfig(true),
  production: buildConfig(false),
};
