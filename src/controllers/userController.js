const userService = require('../services/userService');
const AppError = require('../utils/AppError');
const { parsePositiveId } = require('../utils/validators');

async function generateToken(req, res, next) {
  try {
    const result = await userService.authenticate(req.body || {});
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) throw new AppError('ID de usuário inválido.', 400);

    const user = await userService.getById(id);
    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await userService.create(req.body || {});
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) throw new AppError('ID de usuário inválido.', 400);

    await userService.update(id, req.body || {});
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) throw new AppError('ID de usuário inválido.', 400);

    await userService.remove(id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  generateToken,
  getById,
  create,
  update,
  remove,
};
