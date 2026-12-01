const { Category } = require('../models');
const AppError = require('../utils/AppError');
const {
  isValidSlug,
  parseAllowedFields,
  parsePagination,
  sanitizeString,
} = require('../utils/validators');

const ALLOWED_CATEGORY_FIELDS = new Set(['id', 'name', 'slug', 'use_in_menu']);

async function search(query) {
  const { limit, page } = parsePagination(query);
  const selectedFields = parseAllowedFields(query.fields, ALLOWED_CATEGORY_FIELDS);

  const where = {};
  if (query.use_in_menu === 'true' || query.use_in_menu === 'false') {
    where.use_in_menu = query.use_in_menu === 'true';
  }

  const options = {
    where,
    attributes: selectedFields || ['id', 'name', 'slug', 'use_in_menu'],
    order: [['id', 'ASC']],
  };

  if (limit !== -1) {
    options.limit = limit;
    options.offset = (page - 1) * limit;
  }

  const { rows, count } = await Category.findAndCountAll(options);

  return {
    data: rows,
    total: count,
    limit,
    page: limit === -1 ? 1 : page,
  };
}

async function getById(id) {
  const category = await Category.findByPk(id, {
    attributes: ['id', 'name', 'slug', 'use_in_menu'],
  });

  if (!category) {
    throw new AppError('Categoria não encontrada.', 404);
  }

  return category;
}

async function getBySlug(slug) {
  const cleanSlug = sanitizeString(slug, 140).toLowerCase();
  const category = await Category.findOne({
    where: { slug: cleanSlug },
    attributes: ['id', 'name', 'slug', 'use_in_menu'],
  });

  if (!category) {
    throw new AppError('Categoria não encontrada.', 404);
  }

  return category;
}

async function create({ name, slug, use_in_menu = false }) {
  const cleanName = sanitizeString(name, 120);
  const cleanSlug = sanitizeString(slug, 140).toLowerCase();

  if (!cleanName || !isValidSlug(cleanSlug)) {
    throw new AppError('Nome e slug válido (ex: tenis-esportivos) são obrigatórios.', 400);
  }

  const created = await Category.create({
    name: cleanName,
    slug: cleanSlug,
    use_in_menu: Boolean(use_in_menu),
  });

  return {
    id: created.id,
    name: created.name,
    slug: created.slug,
    use_in_menu: created.use_in_menu,
  };
}

async function update(id, { name, slug, use_in_menu }) {
  const category = await Category.findByPk(id);
  if (!category) {
    throw new AppError('Categoria não encontrada.', 404);
  }

  const cleanName = sanitizeString(name, 120);
  const cleanSlug = sanitizeString(slug, 140).toLowerCase();

  if (!cleanName || !isValidSlug(cleanSlug)) {
    throw new AppError('Nome e slug válido são obrigatórios.', 400);
  }

  await category.update({
    name: cleanName,
    slug: cleanSlug,
    use_in_menu: use_in_menu !== undefined ? Boolean(use_in_menu) : category.use_in_menu,
  });
}

async function remove(id) {
  const deletedCount = await Category.destroy({ where: { id } });
  if (!deletedCount) {
    throw new AppError('Categoria não encontrada.', 404);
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
