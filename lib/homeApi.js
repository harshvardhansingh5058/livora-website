const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

function getDefaultBaseUrls() {
  try {
    const origin = new URL(API_BASE_URL).origin;
    return {
      sliders: `${origin}/uploads/sliders/`,
      categories: `${origin}/uploads/category/`,
      products: `${origin}/uploads/products/`,
      whyChooseUs: `${origin}/uploads/whyChooseUs/`,
      testimonials: `${origin}/uploads/testimonial/`,
      brands: `${origin}/uploads/brands/`,
    };
  } catch {
    return {
      sliders: '',
      categories: '',
      products: '',
      whyChooseUs: '',
      testimonials: '',
      brands: '',
    };
  }
}

async function fetchJson(path) {
  const url = `${API_BASE_URL.replace(/\/+$/, '')}${path}`;
  const response = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

/**
 * Fetch GET /home in a single request and resolve image base URLs from _baseUrls,
 * falling back to env-derived upload paths when _baseUrls is absent.
 */
export async function fetchHomePayload() {
  const fallbackBaseUrls = getDefaultBaseUrls();

  try {
    const homeRes = await fetchJson('/home');

    if (!homeRes?._status) {
      return {
        data: null,
        baseUrls: fallbackBaseUrls,
        error:
          homeRes?._message ||
          'Unable to connect to the Livora catalogue API. Please ensure the backend server is running.',
      };
    }

    const remoteBaseUrls = homeRes._baseUrls || {};
    const baseUrls = {
      sliders: remoteBaseUrls.sliders || fallbackBaseUrls.sliders,
      categories: remoteBaseUrls.categories || fallbackBaseUrls.categories,
      products: remoteBaseUrls.products || fallbackBaseUrls.products,
      whyChooseUs: remoteBaseUrls.whyChooseUs || fallbackBaseUrls.whyChooseUs,
      testimonials: remoteBaseUrls.testimonials || fallbackBaseUrls.testimonials,
      brands: remoteBaseUrls.brands || fallbackBaseUrls.brands,
    };

    return {
      data: homeRes._data || {},
      baseUrls,
      error: '',
    };
  } catch (err) {
    return {
      data: null,
      baseUrls: fallbackBaseUrls,
      error:
        err?.message ||
        'Unable to connect to the Livora catalogue API. Please ensure the backend server is running.',
    };
  }
}
