export const SORT_OPTIONS = [
  { value: '', label: 'Featured Order' },
  { value: 'newest', label: 'Newest First' },
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
];

export const FILTER_PARAM_KEYS = [
  'q',
  'category_slug',
  'sub_category_slug',
  'sub_sub_category_slug',
  'brand_slug',
  'material',
  'colour',
  'min_price',
  'max_price',
  'in_stock',
  'is_featured',
  'is_new_arrivals',
  'is_on_sale',
  'is_best_selling',
  'sort',
  'page',
  'limit',
];

export function parseProductsSearchParams(searchParams) {
  const get = (key) => {
    if (!searchParams) return '';
    if (typeof searchParams.get === 'function') {
      return searchParams.get(key) || '';
    }
    const raw = searchParams[key];
    return Array.isArray(raw) ? raw[0] || '' : raw || '';
  };

  const pageNum = parseInt(get('page'), 10);
  const limitNum = parseInt(get('limit'), 10);

  return {
    q: get('q'),
    category_slug: get('category_slug'),
    sub_category_slug: get('sub_category_slug'),
    sub_sub_category_slug: get('sub_sub_category_slug'),
    brand_slug: get('brand_slug'),
    material: get('material'),
    colour: get('colour'),
    min_price: get('min_price'),
    max_price: get('max_price'),
    in_stock: get('in_stock'),
    is_featured: get('is_featured'),
    is_new_arrivals: get('is_new_arrivals'),
    is_on_sale: get('is_on_sale'),
    is_best_selling: get('is_best_selling'),
    sort: get('sort'),
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1,
    limit: Number.isFinite(limitNum) && limitNum > 0 ? limitNum : 12,
  };
}

export function buildProductsQueryString(filters) {
  const params = new URLSearchParams();
  for (const key of FILTER_PARAM_KEYS) {
    const val = filters[key];
    if (val === undefined || val === null || val === '') continue;
    if (key === 'page' && Number(val) <= 1) continue;
    if (key === 'limit' && Number(val) === 12) continue;
    params.set(key, String(val));
  }
  return params.toString();
}

function formatSlugLabel(slug = '') {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getProductsPageTitle(filters, categoryTree = []) {
  if (filters.is_featured === 'true') return 'Top Rated';
  if (filters.is_best_selling === 'true') return 'Bestselling Products';
  if (filters.is_on_sale === 'true') return 'Onsale Products';
  if (filters.is_new_arrivals === 'true') return 'New Arrivals';
  if (filters.q) return `Search: "${filters.q}"`;

  if (filters.sub_sub_category_slug) {
    for (const cat of categoryTree) {
      for (const sub of cat.subCategories || []) {
        const match = (sub.subSubCategories || []).find(
          (item) => item.slug === filters.sub_sub_category_slug
        );
        if (match) return match.name;
      }
    }
    return formatSlugLabel(filters.sub_sub_category_slug);
  }

  if (filters.sub_category_slug) {
    for (const cat of categoryTree) {
      const match = (cat.subCategories || []).find(
        (sub) => sub.slug === filters.sub_category_slug
      );
      if (match) return match.name;
    }
    return formatSlugLabel(filters.sub_category_slug);
  }

  if (filters.category_slug) {
    const match = categoryTree.find((cat) => cat.slug === filters.category_slug);
    return match ? match.name : formatSlugLabel(filters.category_slug);
  }

  return 'All Products';
}

export function getActiveFilterChips(filters, { brands = [], materials = [], colours = [], categoryTree = [] } = {}) {
  const chips = [];

  if (filters.q) {
    chips.push({ key: 'q', label: `Search: "${filters.q}"`, clearKeys: ['q'] });
  }
  if (filters.is_featured === 'true') {
    chips.push({ key: 'is_featured', label: 'Top Rated', clearKeys: ['is_featured'] });
  }
  if (filters.is_best_selling === 'true') {
    chips.push({ key: 'is_best_selling', label: 'Bestselling Products', clearKeys: ['is_best_selling'] });
  }
  if (filters.is_on_sale === 'true') {
    chips.push({ key: 'is_on_sale', label: 'Onsale Products', clearKeys: ['is_on_sale'] });
  }
  if (filters.is_new_arrivals === 'true') {
    chips.push({ key: 'is_new_arrivals', label: 'New Arrivals', clearKeys: ['is_new_arrivals'] });
  }

  if (filters.category_slug) {
    const cat = categoryTree.find((c) => c.slug === filters.category_slug);
    chips.push({
      key: 'category_slug',
      label: `Category: ${cat?.name || formatSlugLabel(filters.category_slug)}`,
      clearKeys: ['category_slug', 'sub_category_slug', 'sub_sub_category_slug'],
    });
  }

  if (filters.sub_category_slug) {
    let subName = formatSlugLabel(filters.sub_category_slug);
    for (const c of categoryTree) {
      const found = (c.subCategories || []).find((s) => s.slug === filters.sub_category_slug);
      if (found) {
        subName = found.name;
        break;
      }
    }
    chips.push({
      key: 'sub_category_slug',
      label: `Subcategory: ${subName}`,
      clearKeys: ['sub_category_slug', 'sub_sub_category_slug'],
    });
  }

  if (filters.sub_sub_category_slug) {
    let subSubName = formatSlugLabel(filters.sub_sub_category_slug);
    for (const c of categoryTree) {
      for (const s of c.subCategories || []) {
        const found = (s.subSubCategories || []).find((ss) => ss.slug === filters.sub_sub_category_slug);
        if (found) {
          subSubName = found.name;
          break;
        }
      }
    }
    chips.push({
      key: 'sub_sub_category_slug',
      label: `Type: ${subSubName}`,
      clearKeys: ['sub_sub_category_slug'],
    });
  }

  if (filters.brand_slug) {
    const brand = brands.find((b) => b.slug === filters.brand_slug);
    chips.push({
      key: 'brand_slug',
      label: `Brand: ${brand?.name || formatSlugLabel(filters.brand_slug)}`,
      clearKeys: ['brand_slug'],
    });
  }

  if (filters.material) {
    const mat = materials.find(
      (m) => m.slug === filters.material || m._id === filters.material || m.title === filters.material
    );
    chips.push({
      key: 'material',
      label: `Material: ${mat?.title || formatSlugLabel(filters.material)}`,
      clearKeys: ['material'],
    });
  }

  if (filters.colour) {
    const col = colours.find(
      (c) => c.slug === filters.colour || c._id === filters.colour || c.name === filters.colour
    );
    chips.push({
      key: 'colour',
      label: `Colour: ${col?.name || formatSlugLabel(filters.colour)}`,
      clearKeys: ['colour'],
    });
  }

  if (filters.min_price || filters.max_price) {
    const minText = filters.min_price ? `Rs. ${filters.min_price}` : 'Rs. 0';
    const maxText = filters.max_price ? `Rs. ${filters.max_price}` : 'Any';
    chips.push({
      key: 'price',
      label: `Price: ${minText} – ${maxText}`,
      clearKeys: ['min_price', 'max_price'],
    });
  }

  if (filters.in_stock === 'true') {
    chips.push({ key: 'in_stock', label: 'In Stock Only', clearKeys: ['in_stock'] });
  }

  return chips;
}
