/**
 * Converts a string into a URL-safe lowercase slug.
 */
export const toSlug = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

/**
 * Escapes special RegExp characters for safe user search queries.
 */
export const escapeRegex = (value = '') =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Normalizes a phone string to digits only (last 10 digits for Indian mobile matching).
 */
export const normalizePhone = (phone = '') => {
  const digits = phone.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
};

/**
 * Computes total stock from color or size variants when present.
 */
export const resolveTotalStock = (body = {}) => {
  if (Array.isArray(body.colorVariants) && body.colorVariants.length > 0) {
    const sum = body.colorVariants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
    if (sum > 0 || body.totalStock === undefined) return sum;
  }
  if (Array.isArray(body.sizeVariants) && body.sizeVariants.length > 0) {
    const sum = body.sizeVariants.reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
    if (sum > 0 || body.totalStock === undefined) return sum;
  }
  return Math.max(0, Number(body.totalStock) || 0);
};
