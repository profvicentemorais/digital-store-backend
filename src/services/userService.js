const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const { isValidEmail, sanitizeString } = require('../utils/validators');

const JWT_SECRET = process.env.JWT_SECRET || 'digital-store-dev-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
const SALT_ROUNDS = 10;

async function authenticate({ email, password }) {
  const cleanEmail = sanitizeString(email, 180).toLowerCase();
  if (!isValidEmail(cleanEmail) || typeof password !== 'string' || !password) {
    throw new AppError('Informe um e-mail válido e a senha.', 400);
  }

  const user = await User.findOne({ where: { email: cleanEmail } });
  if (!user) {
    throw new AppError('E-mail ou senha inválidos.', 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password);
  if (!passwordMatches) {
    throw new AppError('E-mail ou senha inválidos.', 401);
  }

  const token = jwt.sign(
    { sub: user.id, email: user.email },
    JWT_SECRET,
    { algorithm: 'HS256', expiresIn: JWT_EXPIRES_IN }
  );

  return { token };
}

async function getById(id) {
  const user = await User.findByPk(id, {
    attributes: ['id', 'firstname', 'surname', 'email'],
  });

  if (!user) {
    throw new AppError('Usuário não encontrado.', 404);
  }

  return user;
}

async function create({ firstname, surname, email, password, confirmPassword }) {
  const cleanFirst = sanitizeString(firstname, 100);
  const cleanLast = sanitizeString(surname, 100);
  const cleanEmail = sanitizeString(email, 180).toLowerCase();

  if (!cleanFirst || !cleanLast || !isValidEmail(cleanEmail)) {
    throw new AppError('Nome, sobrenome e e-mail válidos são obrigatórios.', 400);
  }

  if (typeof password !== 'string' || password.length < 6) {
    throw new AppError('A senha deve ter no mínimo 6 caracteres.', 400);
  }

  if (password !== confirmPassword) {
    throw new AppError('A confirmação de senha não confere.', 400);
  }

  const existing = await User.findOne({ where: { email: cleanEmail } });
  if (existing) {
    throw new AppError('Já existe um usuário cadastrado com este e-mail.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const created = await User.create({
    firstname: cleanFirst,
    surname: cleanLast,
    email: cleanEmail,
    password: passwordHash,
  });

  return {
    id: created.id,
    firstname: created.firstname,
    surname: created.surname,
    email: created.email,
  };
}

async function update(id, { firstname, surname, email }) {
  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError('Usuário não encontrado.', 404);
  }

  const cleanFirst = sanitizeString(firstname, 100);
  const cleanLast = sanitizeString(surname, 100);
  const cleanEmail = sanitizeString(email, 180).toLowerCase();

  if (!cleanFirst || !cleanLast || !isValidEmail(cleanEmail)) {
    throw new AppError('Nome, sobrenome e e-mail válidos são obrigatórios.', 400);
  }

  if (cleanEmail !== user.email) {
    const emailTaken = await User.findOne({ where: { email: cleanEmail } });
    if (emailTaken) {
      throw new AppError('Este e-mail já está em uso por outro usuário.', 409);
    }
  }

  await user.update({
    firstname: cleanFirst,
    surname: cleanLast,
    email: cleanEmail,
  });
}

async function remove(id) {
  const deletedCount = await User.destroy({ where: { id } });
  if (!deletedCount) {
    throw new AppError('Usuário não encontrado.', 404);
  }
}

module.exports = {
  authenticate,
  getById,
  create,
  update,
  remove,
};
