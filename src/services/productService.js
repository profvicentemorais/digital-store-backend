const { Op } = require('sequelize');
const {
  sequelize,
  Category,
  Product,
  ProductImage,
  ProductOption,
} = require('../models');
const AppError = require('../utils/AppError');
const {
  isValidSlug,
  parseAllowedFields,
  parsePagination,
  parsePositiveId,
  sanitizeString,
} = require('../utils/validators');

const ALLOWED_PRODUCT_FIELDS = new Set([
  'id',
  'enabled',
  'name',
  'slug',
  'use_in_menu',
  'stock',
  'description',
  'price',
  'price_with_discount',
]);

function formatProductResponse(productInstance, selectedFields = null) {
  const raw = productInstance.toJSON();
  const base = {
    id: raw.id,
    enabled: raw.enabled,
    name: raw.name,
    slug: raw.slug,
    use_in_menu: raw.use_in_menu,
    stock: raw.stock,
    description: raw.description,
    price: raw.price,
    price_with_discount: raw.price_with_discount,
    category_ids: Array.isArray(raw.categories) ? raw.categories.map((c) => c.id) : [],
    images: Array.isArray(raw.images)
      ? raw.images.map((img) => ({ id: img.id, content: img.path }))
      : [],
    options: Array.isArray(raw.options)
      ? raw.options.map((opt) => ({
          id: opt.id,
          title: opt.title,
          shape: opt.shape,
          radius: opt.radius,
          type: opt.type,
          values: opt.values ? opt.values.split(',') : [],
        }))
      : [],
  };

  if (!selectedFields) return base;

  const filtered = {};
  for (const field of selectedFields) {
    if (field in base) filtered[field] = base[field];
  }
  return filtered;
}

function parseOptionFilters(query) {
  const filters = [];
  for (const [key, value] of Object.entries(query)) {
    const match = /^option\[(\d+)\]$/.exec(key);
    if (match && typeof value === 'string' && value.trim()) {
      const optionId = Number(match[1]);
      const values = value
        .split(',')
        .map((v) => v.trim().toLowerCase())
        .filter(Boolean);
      if (values.length > 0) {
        filters.push({ optionId, values });
      }
    }
  }
  return filters;
}

async function search(query) {
  const { limit, page } = parsePagination(query);
  const selectedFields = parseAllowedFields(query.fields, ALLOWED_PRODUCT_FIELDS);

  const where = {};

  // Filtro de busca textual por nome ou descrição
  if (typeof query.match === 'string' && query.match.trim()) {
    const cleanMatch = sanitizeString(query.match, 100);
    where[Op.or] = [
      { name: { [Op.like]: `%${cleanMatch}%` } },
      { description: { [Op.like]: `%${cleanMatch}%` } },
    ];
  }

  // Filtro de faixa de preço (?price-range=100-300)
  if (typeof query['price-range'] === 'string' && query['price-range'].includes('-')) {
    const [minStr, maxStr] = query['price-range'].split('-');
    const minPrice = Number(minStr);
    const maxPrice = Number(maxStr);
    if (!Number.isNaN(minPrice) && !Number.isNaN(maxPrice) && minPrice <= maxPrice) {
      where.price = { [Op.between]: [minPrice, maxPrice] };
    }
  }

  // Filtro por IDs de categorias (?category_ids=1,2)
  const categoryInclude = {
    model: Category,
    as: 'categories',
    attributes: ['id'],
    through: { attributes: [] },
    required: false,
  };

  if (typeof query.category_ids === 'string' && query.category_ids.trim()) {
    const categoryIds = query.category_ids
      .split(',')
      .map(parsePositiveId)
      .filter(Boolean);

    if (categoryIds.length > 0) {
      categoryInclude.where = { id: { [Op.in]: categoryIds } };
      categoryInclude.required = true;
    }
  }

  const products = await Product.findAll({
    where,
    include: [
      categoryInclude,
      { model: ProductImage, as: 'images', attributes: ['id', 'path', 'enabled'] },
      {
        model: ProductOption,
        as: 'options',
        attributes: ['id', 'title', 'shape', 'radius', 'type', 'values'],
      },
    ],
    order: [['id', 'ASC']],
  });

  // Aplica filtros por opções (?option[1]=40,41)
  const optionFilters = parseOptionFilters(query);
  const filteredProducts =
    optionFilters.length === 0
      ? products
      : products.filter((product) =>
          optionFilters.every(({ optionId, values }) =>
            product.options.some((opt) => {
              if (opt.id !== optionId) return false;
              const optVals = (opt.values || '')
                .split(',')
                .map((v) => v.trim().toLowerCase());
              return values.some((v) => optVals.includes(v));
            })
          )
        );

  const total = filteredProducts.length;
  const paginated =
    limit === -1
      ? filteredProducts
      : filteredProducts.slice((page - 1) * limit, page * limit);

  return {
    data: paginated.map((item) => formatProductResponse(item, selectedFields)),
    total,
    limit,
    page: limit === -1 ? 1 : page,
  };
}

async function getById(id) {
  const product = await Product.findByPk(id, {
    include: [
      { model: Category, as: 'categories', attributes: ['id'], through: { attributes: [] } },
      { model: ProductImage, as: 'images', attributes: ['id', 'path', 'enabled'] },
      {
        model: ProductOption,
        as: 'options',
        attributes: ['id', 'title', 'shape', 'radius', 'type', 'values'],
      },
    ],
  });

  if (!product) {
    throw new AppError('Produto não encontrado.', 404);
  }

  return formatProductResponse(product);
}

async function getBySlug(slug) {
  const cleanSlug = sanitizeString(slug, 200).toLowerCase();
  const product = await Product.findOne({
    where: { slug: cleanSlug },
    include: [
      { model: Category, as: 'categories', attributes: ['id'], through: { attributes: [] } },
      { model: ProductImage, as: 'images', attributes: ['id', 'path', 'enabled'] },
      {
        model: ProductOption,
        as: 'options',
        attributes: ['id', 'title', 'shape', 'radius', 'type', 'values'],
      },
    ],
  });

  if (!product) {
    throw new AppError('Produto não encontrado.', 404);
  }

  return formatProductResponse(product);
}

function normalizeRadius(radius) {
  if (typeof radius === 'number' && Number.isInteger(radius) && radius >= 0) {
    return radius;
  }
  if (typeof radius === 'string') {
    const parsed = parseInt(radius.replace(/px$/i, ''), 10);
    if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
  }
  return 0;
}

function normalizeOptionValues(values) {
  if (Array.isArray(values)) {
    return values.map((v) => sanitizeString(String(v), 50)).filter(Boolean).join(',');
  }
  if (typeof values === 'string') {
    return values
      .split(',')
      .map((v) => sanitizeString(v, 50))
      .filter(Boolean)
      .join(',');
  }
  return '';
}

async function create(payload) {
  const cleanName = sanitizeString(payload.name, 180);
  const cleanSlug = sanitizeString(payload.slug, 200).toLowerCase();
  const price = Number(payload.price);
  const priceWithDiscount = Number(
    payload.price_with_discount !== undefined ? payload.price_with_discount : payload.price
  );

  if (!cleanName || !isValidSlug(cleanSlug)) {
    throw new AppError('Nome e slug válido são obrigatórios.', 400);
  }

  if (Number.isNaN(price) || price < 0 || Number.isNaN(priceWithDiscount) || priceWithDiscount < 0) {
    throw new AppError('Os preços informados devem ser números positivos.', 400);
  }

  const createdId = await sequelize.transaction(async (transaction) => {
    const product = await Product.create(
      {
        enabled: Boolean(payload.enabled),
        name: cleanName,
        slug: cleanSlug,
        use_in_menu: Boolean(payload.use_in_menu),
        stock: Number.isInteger(Number(payload.stock)) ? Number(payload.stock) : 0,
        description: sanitizeString(payload.description || '', 2000),
        price,
        price_with_discount: priceWithDiscount,
      },
      { transaction }
    );

    if (Array.isArray(payload.category_ids) && payload.category_ids.length > 0) {
      const validIds = payload.category_ids.map(parsePositiveId).filter(Boolean);
      if (validIds.length > 0) {
        await product.setCategories(validIds, { transaction });
      }
    }

    if (Array.isArray(payload.images) && payload.images.length > 0) {
      const imageRows = payload.images
        .filter((img) => img && typeof (img.content || img.path) === 'string')
        .map((img) => ({
          product_id: product.id,
          enabled: img.enabled !== undefined ? Boolean(img.enabled) : true,
          path: sanitizeString(img.content || img.path, 500),
        }));

      if (imageRows.length > 0) {
        await ProductImage.bulkCreate(imageRows, { transaction });
      }
    }

    if (Array.isArray(payload.options) && payload.options.length > 0) {
      const optionRows = payload.options
        .filter((opt) => opt && opt.title)
        .map((opt) => ({
          product_id: product.id,
          title: sanitizeString(opt.title, 100),
          shape: opt.shape === 'circle' ? 'circle' : 'square',
          radius: normalizeRadius(opt.radius),
          type: opt.type === 'color' ? 'color' : 'text',
          values: normalizeOptionValues(opt.values),
        }))
        .filter((opt) => opt.values.length > 0);

      if (optionRows.length > 0) {
        await ProductOption.bulkCreate(optionRows, { transaction });
      }
    }

    return product.id;
  });

  return getById(createdId);
}

async function update(id, payload) {
  const product = await Product.findByPk(id);
  if (!product) {
    throw new AppError('Produto não encontrado.', 404);
  }

  await sequelize.transaction(async (transaction) => {
    const updateData = {};

    if (payload.enabled !== undefined) updateData.enabled = Boolean(payload.enabled);
    if (payload.name !== undefined) {
      const cleanName = sanitizeString(payload.name, 180);
      if (!cleanName) throw new AppError('Nome do produto inválido.', 400);
      updateData.name = cleanName;
    }
    if (payload.slug !== undefined) {
      const cleanSlug = sanitizeString(payload.slug, 200).toLowerCase();
      if (!isValidSlug(cleanSlug)) throw new AppError('Slug do produto inválido.', 400);
      updateData.slug = cleanSlug;
    }
    if (payload.use_in_menu !== undefined) updateData.use_in_menu = Boolean(payload.use_in_menu);
    if (payload.stock !== undefined) updateData.stock = Number(payload.stock) || 0;
    if (payload.description !== undefined) {
      updateData.description = sanitizeString(payload.description, 2000);
    }
    if (payload.price !== undefined) {
      const price = Number(payload.price);
      if (Number.isNaN(price) || price < 0) throw new AppError('Preço inválido.', 400);
      updateData.price = price;
    }
    if (payload.price_with_discount !== undefined) {
      const discount = Number(payload.price_with_discount);
      if (Number.isNaN(discount) || discount < 0) {
        throw new AppError('Preço com desconto inválido.', 400);
      }
      updateData.price_with_discount = discount;
    }

    await product.update(updateData, { transaction });

    if (Array.isArray(payload.category_ids)) {
      const validIds = payload.category_ids.map(parsePositiveId).filter(Boolean);
      await product.setCategories(validIds, { transaction });
    }

    if (Array.isArray(payload.images)) {
      for (const img of payload.images) {
        if (img.id && img.deleted) {
          await ProductImage.destroy({
            where: { id: img.id, product_id: product.id },
            transaction,
          });
        } else if (img.id && (img.content || img.path)) {
          await ProductImage.update(
            { path: sanitizeString(img.content || img.path, 500) },
            { where: { id: img.id, product_id: product.id }, transaction }
          );
        } else if (!img.id && (img.content || img.path)) {
          await ProductImage.create(
            {
              product_id: product.id,
              enabled: true,
              path: sanitizeString(img.content || img.path, 500),
            },
            { transaction }
          );
        }
      }
    }

    if (Array.isArray(payload.options)) {
      for (const opt of payload.options) {
        if (opt.id && opt.deleted) {
          await ProductOption.destroy({
            where: { id: opt.id, product_id: product.id },
            transaction,
          });
        } else if (opt.id) {
          const optUpdates = {};
          if (opt.title) optUpdates.title = sanitizeString(opt.title, 100);
          if (opt.shape) optUpdates.shape = opt.shape === 'circle' ? 'circle' : 'square';
          if (opt.radius !== undefined) optUpdates.radius = normalizeRadius(opt.radius);
          if (opt.type) optUpdates.type = opt.type === 'color' ? 'color' : 'text';
          if (opt.values !== undefined) optUpdates.values = normalizeOptionValues(opt.values);

          await ProductOption.update(optUpdates, {
            where: { id: opt.id, product_id: product.id },
            transaction,
          });
        } else if (opt.title && opt.values) {
          await ProductOption.create(
            {
              product_id: product.id,
              title: sanitizeString(opt.title, 100),
              shape: opt.shape === 'circle' ? 'circle' : 'square',
              radius: normalizeRadius(opt.radius),
              type: opt.type === 'color' ? 'color' : 'text',
              values: normalizeOptionValues(opt.values),
            },
            { transaction }
          );
        }
      }
    }
  });
}

async function remove(id) {
  const deletedCount = await Product.destroy({ where: { id } });
  if (!deletedCount) {
    throw new AppError('Produto não encontrado.', 404);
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
