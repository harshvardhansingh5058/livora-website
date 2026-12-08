import api from '@/lib/api';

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

// Client-side in-memory deduplication & 5-minute TTL cache for shared layout/filter requests
const CLIENT_TTL_MS = 5 * 60 * 1000;
const clientCache = {
  config: { data: null, expiresAt: 0, promise: null },
  socialLinks: { data: null, expiresAt: 0, promise: null },
  categoryTree: { data: null, expiresAt: 0, promise: null },
};

export async function fetchSiteConfigCached() {
  const entry = clientCache.config;
  const now = Date.now();
  if (entry.data && entry.expiresAt > now) return entry.data;
  if (entry.promise) return entry.promise;

  entry.promise = api
    .get('/configuration')
    .then(({ data }) => {
      if (data?._status) {
        const normalized = normalizeConfiguration(data._data);
        entry.data = normalized;
        entry.expiresAt = Date.now() + CLIENT_TTL_MS;
        return normalized;
      }
      return DEFAULT_SITE_CONFIG;
    })
    .catch(() => DEFAULT_SITE_CONFIG)
    .finally(() => {
      entry.promise = null;
    });

  return entry.promise;
}

export async function fetchSocialLinksCached() {
  const entry = clientCache.socialLinks;
  const now = Date.now();
  if (entry.data && entry.expiresAt > now) return entry.data;
  if (entry.promise) return entry.promise;

  entry.promise = api
    .get('/social-links')
    .then(({ data }) => {
      const list =
        data?._status && Array.isArray(data._data)
          ? data._data.filter(
              (item) =>
                item?.link &&
                /^https?:\/\//i.test(item.link) &&
                !/map|embed/i.test(String(item.platform || ''))
            )
          : [];
      entry.data = list;
      entry.expiresAt = Date.now() + CLIENT_TTL_MS;
      return list;
    })
    .catch(() => [])
    .finally(() => {
      entry.promise = null;
    });

  return entry.promise;
}

export async function fetchCategoryTreeCached() {
  const entry = clientCache.categoryTree;
  const now = Date.now();
  if (entry.data && entry.expiresAt > now) return entry.data;
  if (entry.promise) return entry.promise;

  entry.promise = Promise.allSettled([
    api.get('/categories', { params: { limit: 50 } }),
    api.get('/sub-categories', { params: { limit: 150 } }),
    api.get('/sub-sub-categories', { params: { limit: 300 } }),
  ])
    .then(([catRes, subRes, subSubRes]) => {
      const categories =
        catRes.status === 'fulfilled' && Array.isArray(catRes.value?.data?._data)
          ? catRes.value.data._data
          : [];
      const subCategories =
        subRes.status === 'fulfilled' && Array.isArray(subRes.value?.data?._data)
          ? subRes.value.data._data
          : [];
      const subSubCategories =
        subSubRes.status === 'fulfilled' &&
        Array.isArray(subSubRes.value?.data?._data)
          ? subSubRes.value.data._data
          : [];

      const tree = buildCategoryTree(categories, subCategories, subSubCategories);
      if (tree.length > 0) {
        entry.data = tree;
        entry.expiresAt = Date.now() + CLIENT_TTL_MS;
      }
      return tree;
    })
    .catch(() => [])
    .finally(() => {
      entry.promise = null;
    });

  return entry.promise;
}
