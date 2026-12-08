const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

function getDefaultBaseUrls() {
  try {
    const origin = new URL(API_BASE_URL).origin;
    return {
      slider: `${origin}/uploads/sliders/`,
      category: `${origin}/uploads/category/`,
      product: `${origin}/uploads/products/`,
      whyChooseUs: `${origin}/uploads/whyChooseUs/`,
      testimonial: `${origin}/uploads/testimonial/`,
    };
  } catch {
    return {
      slider: '',
      category: '',
      product: '',
      whyChooseUs: '',
      testimonial: '',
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
 * Fetch GET /home along with per-resource _baseUrl values (since /home omits _baseUrl).
 * Safe for both Server Components and Client Components.
 */
export async function fetchHomePayload() {
  const baseUrls = getDefaultBaseUrls();

  try {
    const [homeRes, sliderRes, catRes, prodRes, whyRes, testRes] =
      await Promise.allSettled([
        fetchJson('/home'),
        fetchJson('/sliders?limit=1'),
        fetchJson('/categories?limit=1'),
        fetchJson('/products?limit=1'),
        fetchJson('/why-choose-us?limit=1'),
        fetchJson('/testimonials?limit=1'),
      ]);

    if (homeRes.status !== 'fulfilled' || !homeRes.value?._status) {
      const reasonMessage =
        homeRes.status === 'fulfilled'
          ? homeRes.value?._message
          : homeRes.reason?.message;
      return {
        data: null,
        baseUrls,
        error:
          reasonMessage ||
          'Unable to connect to the Livora catalogue API. Please ensure the backend server is running.',
      };
    }

    if (sliderRes.status === 'fulfilled' && sliderRes.value?._baseUrl) {
      baseUrls.slider = sliderRes.value._baseUrl;
    }
    if (catRes.status === 'fulfilled' && catRes.value?._baseUrl) {
      baseUrls.category = catRes.value._baseUrl;
    }
    if (prodRes.status === 'fulfilled' && prodRes.value?._baseUrl) {
      baseUrls.product = prodRes.value._baseUrl;
    }
    if (whyRes.status === 'fulfilled' && whyRes.value?._baseUrl) {
      baseUrls.whyChooseUs = whyRes.value._baseUrl;
    }
    if (testRes.status === 'fulfilled' && testRes.value?._baseUrl) {
      baseUrls.testimonial = testRes.value._baseUrl;
    }

    return {
      data: homeRes.value._data || {},
      baseUrls,
      error: '',
    };
  } catch (err) {
    return {
      data: null,
      baseUrls,
      error:
        err?.message ||
        'Unable to connect to the Livora catalogue API. Please ensure the backend server is running.',
    };
  }
}
