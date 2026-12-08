import { cache } from 'react';
import { DEFAULT_SITE_CONFIG, normalizeConfiguration } from '@/lib/siteConfig';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

async function fetchApiJson(path, { revalidate } = {}) {
  const url = `${API_BASE_URL.replace(/\/+$/, '')}${path}`;
  const options = {
    signal: AbortSignal.timeout(8000),
  };
  if (typeof revalidate === 'number') {
    options.next = { revalidate };
  } else {
    options.cache = 'no-store';
  }
  const response = await fetch(url, options);
  const payload = await response.json().catch(() => null);
  return { status: response.status, ok: response.ok, payload };
}

function extractWhatsappUrl(rawConfigData, fallbackPhone) {
  if (Array.isArray(rawConfigData)) {
    for (const item of rawConfigData) {
      const platform = String(item?.platform || '').toLowerCase();
      const link = String(item?.link || '').trim();
      if (platform.includes('whatsapp') && link) {
        if (/^https?:\/\//i.test(link)) return link;
        const digits = link.replace(/\D/g, '');
        if (digits) return `https://wa.me/${digits}`;
      }
    }
  }
  const digits = String(fallbackPhone || '').replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : '';
}

export const fetchProductBySlug = cache(async (slug) => {
  if (!slug || typeof slug !== 'string') {
    return { product: null, baseUrl: '', notFound: true };
  }

  try {
    const { ok, status, payload } = await fetchApiJson(
      `/products/${encodeURIComponent(slug)}`
    );

    if (status === 404 || !ok || !payload?._status || !payload?._data) {
      return { product: null, baseUrl: '', notFound: true };
    }

    const product = payload._data;
    if (product.status === false) {
      return { product: null, baseUrl: '', notFound: true };
    }

    return {
      product,
      baseUrl: payload._baseUrl || '',
      notFound: false,
    };
  } catch {
    return { product: null, baseUrl: '', notFound: false, error: 'Unable to fetch product.' };
  }
});

export async function fetchProductExtras(product) {
  const categorySlug = product?.parent_category_id?.slug || '';

  const [configRes, relatedRes, upsellRes] = await Promise.allSettled([
    fetchApiJson('/configuration', { revalidate: 300 }),
    categorySlug
      ? fetchApiJson(
          `/products?category_slug=${encodeURIComponent(categorySlug)}&limit=9`
        )
      : Promise.resolve(null),
    fetchApiJson('/products?is_best_selling=true&limit=9'),
  ]);

  let siteConfig = { ...DEFAULT_SITE_CONFIG };
  let whatsappUrl = extractWhatsappUrl(null, DEFAULT_SITE_CONFIG.phone);

  if (
    configRes.status === 'fulfilled' &&
    configRes.value?.ok &&
    configRes.value?.payload?._status
  ) {
    const rawConfig = configRes.value.payload._data;
    siteConfig = normalizeConfiguration(rawConfig);
    whatsappUrl = extractWhatsappUrl(rawConfig, siteConfig.phone);
  }

  let relatedProducts = [];
  let relatedBaseUrl = '';

  if (
    relatedRes.status === 'fulfilled' &&
    relatedRes.value?.ok &&
    relatedRes.value?.payload?._status
  ) {
    const list = Array.isArray(relatedRes.value.payload._data)
      ? relatedRes.value.payload._data
      : [];
    relatedProducts = list
      .filter((item) => String(item._id) !== String(product._id))
      .slice(0, 8);
    relatedBaseUrl = relatedRes.value.payload._baseUrl || '';
  }

  let upsellProducts = [];
  let upsellBaseUrl = '';

  if (
    upsellRes.status === 'fulfilled' &&
    upsellRes.value?.ok &&
    upsellRes.value?.payload?._status
  ) {
    const list = Array.isArray(upsellRes.value.payload._data)
      ? upsellRes.value.payload._data
      : [];
    upsellProducts = list
      .filter((item) => String(item._id) !== String(product._id))
      .slice(0, 8);
    upsellBaseUrl = upsellRes.value.payload._baseUrl || '';
  }

  return {
    siteConfig,
    whatsappUrl,
    relatedProducts,
    relatedBaseUrl,
    upsellProducts,
    upsellBaseUrl,
  };
}
