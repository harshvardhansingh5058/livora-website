import { cache } from 'react';
import { buildCategoryTree } from '@/lib/siteConfig';
import {
  buildProductsQueryString,
  parseProductsSearchParams,
} from '@/lib/productsQuery';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

async function fetchApiJson(path, { revalidate } = {}) {
  const url = `${API_BASE_URL.replace(/\/+$/, '')}${path}`;
  const fetchOptions = {
    signal: AbortSignal.timeout(8000),
  };
  if (typeof revalidate === 'number') {
    fetchOptions.next = { revalidate };
  } else {
    fetchOptions.cache = 'no-store';
  }
  const response = await fetch(url, fetchOptions);
  const payload = await response.json().catch(() => null);
  return { status: response.status, ok: response.ok, payload };
}

function getId(ref) {
  if (!ref) return '';
  return typeof ref === 'object' ? String(ref._id || '') : String(ref);
}

function matchesParent(ref, targetRecord) {
  if (!ref || !targetRecord) return false;
  const refSlug = typeof ref === 'object' ? ref.slug : '';
  const refId = getId(ref);
  if (refSlug && targetRecord.slug && refSlug === targetRecord.slug) return true;
  if (refId && targetRecord._id && refId === String(targetRecord._id)) return true;
  return false;
}

export async function fetchAllCategories() {
  try {
    const { ok, payload } = await fetchApiJson('/categories?limit=100', {
      revalidate: 300,
    });
    if (!ok || !payload?._status) {
      return {
        categories: [],
        baseUrl: '',
        error: payload?._message || 'Unable to load categories.',
      };
    }
    return {
      categories: Array.isArray(payload._data) ? payload._data : [],
      baseUrl: payload._baseUrl || '',
      error: '',
    };
  } catch (err) {
    return {
      categories: [],
      baseUrl: '',
      error: err?.message || 'Unable to load categories.',
    };
  }
}

export async function fetchAllBrands() {
  try {
    const { ok, payload } = await fetchApiJson('/brands?limit=100', {
      revalidate: 300,
    });
    if (!ok || !payload?._status) {
      return {
        brands: [],
        baseUrl: '',
        error: payload?._message || 'Unable to load brands.',
      };
    }
    return {
      brands: Array.isArray(payload._data) ? payload._data : [],
      baseUrl: payload._baseUrl || '',
      error: '',
    };
  } catch (err) {
    return {
      brands: [],
      baseUrl: '',
      error: err?.message || 'Unable to load brands.',
    };
  }
}

export const fetchCategoryDetails = cache(async (slug) => {
  if (!slug) return { record: null, baseUrl: '', notFound: true };
  try {
    const { ok, status, payload } = await fetchApiJson(
      `/categories/${encodeURIComponent(slug)}`
    );
    if (status === 404 || !ok || !payload?._status || !payload?._data) {
      return { record: null, baseUrl: '', notFound: true };
    }
    if (payload._data.status === false) {
      return { record: null, baseUrl: '', notFound: true };
    }
    return { record: payload._data, baseUrl: payload._baseUrl || '', notFound: false };
  } catch {
    return { record: null, baseUrl: '', notFound: false, error: 'Unable to load category.' };
  }
});

export const fetchSubCategoryDetails = cache(async (slug) => {
  if (!slug) return { record: null, baseUrl: '', notFound: true };
  try {
    const { ok, status, payload } = await fetchApiJson(
      `/sub-categories/${encodeURIComponent(slug)}`
    );
    if (status === 404 || !ok || !payload?._status || !payload?._data) {
      return { record: null, baseUrl: '', notFound: true };
    }
    if (payload._data.status === false) {
      return { record: null, baseUrl: '', notFound: true };
    }
    return { record: payload._data, baseUrl: payload._baseUrl || '', notFound: false };
  } catch {
    return { record: null, baseUrl: '', notFound: false, error: 'Unable to load sub-category.' };
  }
});

export const fetchSubSubCategoryDetails = cache(async (slug) => {
  if (!slug) return { record: null, baseUrl: '', notFound: true };
  try {
    const { ok, status, payload } = await fetchApiJson(
      `/sub-sub-categories/${encodeURIComponent(slug)}`
    );
    if (status === 404 || !ok || !payload?._status || !payload?._data) {
      return { record: null, baseUrl: '', notFound: true };
    }
    if (payload._data.status === false) {
      return { record: null, baseUrl: '', notFound: true };
    }
    return { record: payload._data, baseUrl: payload._baseUrl || '', notFound: false };
  } catch {
    return { record: null, baseUrl: '', notFound: false, error: 'Unable to load sub-sub-category.' };
  }
});

export const fetchBrandDetails = cache(async (slug) => {
  if (!slug) return { record: null, baseUrl: '', notFound: true };
  try {
    const { ok, status, payload } = await fetchApiJson(
      `/brands/${encodeURIComponent(slug)}`
    );
    if (status === 404 || !ok || !payload?._status || !payload?._data) {
      return { record: null, baseUrl: '', notFound: true };
    }
    if (payload._data.status === false) {
      return { record: null, baseUrl: '', notFound: true };
    }
    return { record: payload._data, baseUrl: payload._baseUrl || '', notFound: false };
  } catch {
    return { record: null, baseUrl: '', notFound: false, error: 'Unable to load brand.' };
  }
});

export async function fetchScopedProductsAndFilters(
  lockedScope,
  rawSearchParams,
  { includeCategoryTree = false } = {}
) {
  const parsed = parseProductsSearchParams(rawSearchParams);
  const effective = { ...parsed, ...lockedScope };
  const qs = buildProductsQueryString(effective);
  const productsPath = qs ? `/products?${qs}` : '/products';

  const requests = [
    fetchApiJson(productsPath),
    fetchApiJson('/filter-options', { revalidate: 300 }),
  ];
  if (includeCategoryTree) {
    requests.push(
      fetchApiJson('/categories?limit=50', { revalidate: 300 }),
      fetchApiJson('/sub-categories?limit=150', { revalidate: 300 }),
      fetchApiJson('/sub-sub-categories?limit=300', { revalidate: 300 })
    );
  }

  const results = await Promise.allSettled(requests);
  const [prodRes, optRes, catRes, subRes, subSubRes] = results;

  let initialProducts = null;
  let initialBaseUrl = '';
  let initialPaginate = null;
  let initialError = '';

  if (prodRes.status === 'fulfilled' && prodRes.value?.ok && prodRes.value?.payload?._status) {
    const p = prodRes.value.payload;
    initialProducts = Array.isArray(p._data) ? p._data : [];
    initialBaseUrl = p._baseUrl || '';
    initialPaginate = p._paginate || {
      current_page: effective.page,
      total_page: 1,
      total_records: initialProducts.length,
    };
  } else {
    initialError =
      (prodRes.status === 'fulfilled' ? prodRes.value?.payload?._message : prodRes.reason?.message) ||
      'Unable to load products.';
  }

  const opt =
    optRes.status === 'fulfilled' && optRes.value?.ok && optRes.value?.payload?._status
      ? optRes.value.payload._data || {}
      : {};

  let categoryTree = [];
  if (includeCategoryTree) {
    const categories =
      catRes?.status === 'fulfilled' && Array.isArray(catRes.value?.payload?._data)
        ? catRes.value.payload._data
        : [];
    const subCategories =
      subRes?.status === 'fulfilled' && Array.isArray(subRes.value?.payload?._data)
        ? subRes.value.payload._data
        : [];
    const subSubCategories =
      subSubRes?.status === 'fulfilled' && Array.isArray(subSubRes.value?.payload?._data)
        ? subSubRes.value.payload._data
        : [];
    categoryTree = buildCategoryTree(categories, subCategories, subSubCategories);
  }

  const initialFilterData = {
    brands: Array.isArray(opt.brands) ? opt.brands : [],
    materials: Array.isArray(opt.materials) ? opt.materials : [],
    colours: Array.isArray(opt.colours) ? opt.colours : [],
    categoryTree,
  };

  return {
    initialProducts,
    initialBaseUrl,
    initialPaginate,
    initialError,
    initialFilterData,
  };
}

export async function fetchSubCategoriesForCategory(categorySlug) {
  try {
    const { ok, payload } = await fetchApiJson(
      `/sub-categories?category_slug=${encodeURIComponent(categorySlug)}&limit=100`
    );
    if (!ok || !payload?._status) return { items: [], baseUrl: '' };
    return {
      items: Array.isArray(payload._data) ? payload._data : [],
      baseUrl: payload._baseUrl || '',
    };
  } catch {
    return { items: [], baseUrl: '' };
  }
}

export async function fetchSubSubCategoriesForSubCategory(categorySlug, subCategorySlug) {
  try {
    const { ok, payload } = await fetchApiJson(
      `/sub-sub-categories?category_slug=${encodeURIComponent(
        categorySlug
      )}&sub_category_slug=${encodeURIComponent(subCategorySlug)}&limit=100`
    );
    if (!ok || !payload?._status) return { items: [], baseUrl: '' };
    return {
      items: Array.isArray(payload._data) ? payload._data : [],
      baseUrl: payload._baseUrl || '',
    };
  } catch {
    return { items: [], baseUrl: '' };
  }
}

export function verifyHierarchy({ category, subCategory, subSubCategory }) {
  if (!category) return false;
  if (subCategory && !matchesParent(subCategory.parent_category_id, category)) {
    return false;
  }
  if (subSubCategory) {
    if (!subCategory) return false;
    if (!matchesParent(subSubCategory.parent_category_id, category)) return false;
    if (!matchesParent(subSubCategory.sub_category_id, subCategory)) return false;
  }
  return true;
}
