import { DEFAULT_SITE_CONFIG, normalizeConfiguration } from '@/lib/siteConfig';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

async function fetchJson(path, { revalidate } = {}) {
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
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function fetchFaqsData(category = '') {
  try {
    const requests = [fetchJson('/faqs?limit=100')];
    if (category) {
      requests.push(
        fetchJson(`/faqs?category=${encodeURIComponent(category)}&limit=100`)
      );
    }

    const [allRes, filteredRes] = await Promise.all(requests);

    if (!allRes?._status) {
      return {
        faqs: [],
        categories: [],
        error: allRes?._message || 'Unable to load FAQs.',
      };
    }

    const allFaqs = Array.isArray(allRes._data) ? allRes._data : [];
    const categories = Array.from(
      new Set(allFaqs.map((item) => item?.category).filter(Boolean))
    );

    const faqs = category
      ? Array.isArray(filteredRes?._data)
        ? filteredRes._data
        : []
      : allFaqs;

    return {
      faqs,
      categories,
      error: '',
    };
  } catch (err) {
    return {
      faqs: [],
      categories: [],
      error: err?.message || 'Unable to load frequently asked questions.',
    };
  }
}

export async function fetchAboutData() {
  const [whyRes, testRes] = await Promise.allSettled([
    fetchJson('/why-choose-us?limit=24', { revalidate: 300 }),
    fetchJson('/testimonials?limit=24', { revalidate: 300 }),
  ]);

  const whyOk = whyRes.status === 'fulfilled' && whyRes.value?._status;
  const testOk = testRes.status === 'fulfilled' && testRes.value?._status;

  const whyChooseUs =
    whyOk && Array.isArray(whyRes.value._data) ? whyRes.value._data : [];
  const whyBaseUrl = whyOk ? whyRes.value._baseUrl || '' : '';

  const testimonials =
    testOk && Array.isArray(testRes.value._data) ? testRes.value._data : [];
  const testimonialBaseUrl = testOk ? testRes.value._baseUrl || '' : '';

  const error =
    !whyOk && !testOk
      ? (whyRes.status === 'rejected' && whyRes.reason?.message) ||
        'Unable to connect to the Livora server.'
      : '';

  return {
    whyChooseUs,
    whyBaseUrl,
    testimonials,
    testimonialBaseUrl,
    error,
  };
}

export async function fetchContactData() {
  const [configRes, socialRes] = await Promise.allSettled([
    fetchJson('/configuration', { revalidate: 300 }),
    fetchJson('/social-links', { revalidate: 300 }),
  ]);

  const configOk = configRes.status === 'fulfilled' && configRes.value?._status;
  const socialOk = socialRes.status === 'fulfilled' && socialRes.value?._status;

  const rawConfig = configOk ? configRes.value._data : null;
  const rawSocial = socialOk && Array.isArray(socialRes.value._data) ? socialRes.value._data : [];

  const siteConfig = normalizeConfiguration(rawConfig);

  let mapUrl = '';
  let whatsappUrl = '';

  const combinedRows = [
    ...(Array.isArray(rawConfig) ? rawConfig : []),
    ...rawSocial,
  ];

  for (const row of combinedRows) {
    const key = String(row?.platform || '').toLowerCase();
    const link = String(row?.link || '').trim();
    if (!link) continue;

    if (!mapUrl && /map|embed/.test(key) && /^https?:\/\//i.test(link)) {
      mapUrl = link;
    }
    if (!whatsappUrl && key.includes('whatsapp')) {
      if (/^https?:\/\//i.test(link)) {
        whatsappUrl = link;
      } else {
        const digits = link.replace(/\D/g, '');
        if (digits) whatsappUrl = `https://wa.me/${digits}`;
      }
    }
  }

  if (!whatsappUrl && siteConfig.phone) {
    const digits = siteConfig.phone.replace(/\D/g, '');
    if (digits) whatsappUrl = `https://wa.me/${digits}`;
  }

  const socialLinks = rawSocial.filter((item) => {
    const key = String(item?.platform || '').toLowerCase();
    return (
      item?.link &&
      /^https?:\/\//i.test(item.link) &&
      !/map|embed/.test(key)
    );
  });

  const error =
    !configOk && !socialOk
      ? 'Unable to load live contact details. Showing default studio information.'
      : '';

  return {
    siteConfig: siteConfig || DEFAULT_SITE_CONFIG,
    socialLinks,
    whatsappUrl,
    mapUrl,
    error,
  };
}
