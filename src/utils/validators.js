const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parsePositiveId(raw) {
  if (raw === undefined || raw === null) return null;
  const str = String(raw).trim();
  if (!/^[1-9]\d{0,9}$/.test(str)) return null;
  return Number(str);
}

function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 180 && EMAIL_REGEX.test(email.trim());
}

function isValidSlug(slug) {
  return typeof slug === 'string' && slug.length >= 2 && slug.length <= 200 && SLUG_REGEX.test(slug.trim());
}

function sanitizeString(value, maxLength = 255) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

function parsePagination(query) {
  const rawLimit = query.limit !== undefined ? Number(query.limit) : 12;
  const rawPage = query.page !== undefined ? Number(query.page) : 1;

  const limit =
    Number.isInteger(rawLimit) && (rawLimit === -1 || (rawLimit > 0 && rawLimit <= 100))
      ? rawLimit
      : 12;

  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  return { limit, page };
}

function parseAllowedFields(rawFields, allowedSet) {
  if (typeof rawFields !== 'string' || !rawFields.trim()) return null;

  const selected = rawFields
    .split(',')
    .map((field) => field.trim())
    .filter((field) => allowedSet.has(field));

  return selected.length > 0 ? [...new Set(selected)] : null;
}

module.exports = {
  parsePositiveId,
  isValidEmail,
  isValidSlug,
  sanitizeString,
  parsePagination,
  parseAllowedFields,
};
