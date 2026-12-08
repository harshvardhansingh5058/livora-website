export const DEFAULT_SITE_CONFIG = {
  phone: '+91-98745 61230',
  email: 'hello@livora.in',
  address: '42 Heritage Craft Lane, Mansarovar, Jaipur, Rajasthan 302020',
};

/**
 * Normalize /configuration API response (supports either object or [{ platform, link }] array).
 */
export function normalizeConfiguration(rawData) {
  if (!rawData) return { ...DEFAULT_SITE_CONFIG };

  if (!Array.isArray(rawData) && typeof rawData === 'object') {
    return {
      phone: rawData.phone || rawData.mobile || DEFAULT_SITE_CONFIG.phone,
      email: rawData.email || DEFAULT_SITE_CONFIG.email,
      address: rawData.address || DEFAULT_SITE_CONFIG.address,
    };
  }

  if (Array.isArray(rawData)) {
    const result = { ...DEFAULT_SITE_CONFIG };
    for (const item of rawData) {
      const key = String(item?.platform || '').toLowerCase();
      const value = String(item?.link || '').trim();
      if (!value) continue;

      if (/phone|mobile|tel|whatsapp/.test(key) && !/^https?:\/\//i.test(value)) {
        result.phone = value;
      } else if (/email|mail/.test(key)) {
        result.email = value.replace(/^mailto:/i, '');
      } else if (/address|location/.test(key)) {
        result.address = value;
      }
    }
    return result;
  }

  return { ...DEFAULT_SITE_CONFIG };
}

/**
 * Build a 3-level Category -> SubCategory -> SubSubCategory tree.
 */
export function buildCategoryTree(categories = [], subCategories = [], subSubCategories = []) {
  const subSubBySubId = new Map();

  for (const item of subSubCategories) {
    const subId =
      typeof item.sub_category_id === 'object'
        ? item.sub_category_id?._id
        : item.sub_category_id;
    if (!subId) continue;

    const key = String(subId);
    if (!subSubBySubId.has(key)) subSubBySubId.set(key, []);
    subSubBySubId.get(key).push(item);
  }

  const subByCatId = new Map();

  for (const sub of subCategories) {
    const catId =
      typeof sub.parent_category_id === 'object'
        ? sub.parent_category_id?._id
        : sub.parent_category_id;
    if (!catId) continue;

    const key = String(catId);
    if (!subByCatId.has(key)) subByCatId.set(key, []);
    subByCatId.get(key).push({
      ...sub,
      subSubCategories: subSubBySubId.get(String(sub._id)) || [],
    });
  }

  return categories.map((cat) => ({
    ...cat,
    subCategories: subByCatId.get(String(cat._id)) || [],
  }));
}
