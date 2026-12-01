const productService = require('../services/productService');
const AppError = require('../utils/AppError');
const { parsePositiveId } = require('../utils/validators');

async function search(req, res, next) {
  try {
    const result = await productService.search(req.query);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) throw new AppError('ID de produto inválido.', 400);

    const product = await productService.getById(id);
    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
}

async function getBySlug(req, res, next) {
  try {
    const product = await productService.getBySlug(req.params.slug);
    return res.status(200).json(product);
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const created = await productService.create(req.body || {});
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) throw new AppError('ID de produto inválido.', 400);

    await productService.update(id, req.body || {});
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) throw new AppError('ID de produto inválido.', 400);

    await productService.remove(id);
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  search,
  getById,
  getBySlug,
  create,
  update,
  remove,
};
