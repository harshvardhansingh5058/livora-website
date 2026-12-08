const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'
).replace(/\/+$/, '');
const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website'
).replace(/\/+$/, '');

async function fetchList(path) {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return [];
    const payload = await response.json();
    return payload?._status && Array.isArray(payload._data) ? payload._data : [];
  } catch {
    return [];
  }
}

export default async function sitemap() {
  const staticPaths = [
    { path: '/', priority: 1.0, changeFrequency: 'daily' },
    { path: '/products', priority: 0.9, changeFrequency: 'daily' },
    { path: '/categories', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/brands', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/about-us', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/contact-us', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/frequently-questions', priority: 0.6, changeFrequency: 'weekly' },
    { path: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/term-of-use', priority: 0.3, changeFrequency: 'yearly' },
  ];

  const entries = staticPaths.map((item) => ({
    url: `${SITE_URL}${item.path}`,
    changeFrequency: item.changeFrequency,
    priority: item.priority,
  }));

  const [categories, subCategories, subSubCategories, brands, products] =
    await Promise.all([
      fetchList('/categories?limit=100'),
      fetchList('/sub-categories?limit=200'),
      fetchList('/sub-sub-categories?limit=300'),
      fetchList('/brands?limit=100'),
      fetchList('/products?limit=50'),
    ]);

  const catSlugById = new Map();
  for (const cat of categories) {
    if (!cat?.slug) continue;
    catSlugById.set(String(cat._id), cat.slug);
    entries.push({
      url: `${SITE_URL}/categories/${cat.slug}`,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  const subSlugById = new Map();
  for (const sub of subCategories) {
    const parentId =
      typeof sub.parent_category_id === 'object'
        ? sub.parent_category_id?._id
        : sub.parent_category_id;
    const catSlug = catSlugById.get(String(parentId));
    if (!catSlug || !sub?.slug) continue;
    subSlugById.set(String(sub._id), { catSlug, subSlug: sub.slug });
    entries.push({
      url: `${SITE_URL}/categories/${catSlug}/${sub.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const subSub of subSubCategories) {
    const subId =
      typeof subSub.sub_category_id === 'object'
        ? subSub.sub_category_id?._id
        : subSub.sub_category_id;
    const parentSlugs = subSlugById.get(String(subId));
    if (!parentSlugs || !subSub?.slug) continue;
    entries.push({
      url: `${SITE_URL}/categories/${parentSlugs.catSlug}/${parentSlugs.subSlug}/${subSub.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const brand of brands) {
    if (!brand?.slug) continue;
    entries.push({
      url: `${SITE_URL}/brands/${brand.slug}`,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const product of products) {
    if (!product?.slug) continue;
    entries.push({
      url: `${SITE_URL}/product-details/${product.slug}`,
      changeFrequency: 'daily',
      priority: 0.8,
    });
  }

  return entries;
}
