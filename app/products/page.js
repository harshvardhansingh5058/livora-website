import { Suspense } from 'react';
import { buildCategoryTree } from '@/lib/siteConfig';
import {
  buildProductsQueryString,
  getProductsPageTitle,
  parseProductsSearchParams,
} from '@/lib/productsQuery';
import ProductsClient from '@/components/products/ProductsClient';
import ProductsPageSkeleton from '@/components/products/ProductsPageSkeleton';

export const dynamic = 'force-dynamic';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/website';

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

export async function generateMetadata({ searchParams }) {
  const resolved = await searchParams;
  const filters = parseProductsSearchParams(resolved);
  const title = getProductsPageTitle(filters);
  return {
    title,
    description: `Browse ${title.toLowerCase()} in Livora's handcrafted furniture catalogue.`,
    alternates: {
      canonical: '/products',
    },
  };
}

async function ProductsContent({ searchParams }) {
  const resolvedParams = await searchParams;
  const filters = parseProductsSearchParams(resolvedParams);
  const qs = buildProductsQueryString(filters);
  const productsPath = qs ? `/products?${qs}` : '/products';

  let initialProducts = null;
  let initialBaseUrl = '';
  let initialPaginate = null;
  let initialError = '';
  let initialFilterData = null;

  try {
    const [prodRes, optRes, catRes, subRes, subSubRes] =
      await Promise.allSettled([
        fetchJson(productsPath),
        fetchJson('/filter-options'),
        fetchJson('/categories?limit=50'),
        fetchJson('/sub-categories?limit=150'),
        fetchJson('/sub-sub-categories?limit=300'),
      ]);

    if (prodRes.status === 'fulfilled' && prodRes.value?._status) {
      initialProducts = Array.isArray(prodRes.value._data)
        ? prodRes.value._data
        : [];
      initialBaseUrl = prodRes.value._baseUrl || '';
      initialPaginate = prodRes.value._paginate || {
        current_page: filters.page,
        total_page: 1,
        total_records: initialProducts.length,
      };
    } else {
      initialError =
        (prodRes.status === 'fulfilled'
          ? prodRes.value?._message
          : prodRes.reason?.message) ||
        'Unable to connect to the Livora catalogue server.';
    }

    const opt =
      optRes.status === 'fulfilled' && optRes.value?._status
        ? optRes.value._data || {}
        : {};
    const categories =
      catRes.status === 'fulfilled' && Array.isArray(catRes.value?._data)
        ? catRes.value._data
        : [];
    const subCategories =
      subRes.status === 'fulfilled' && Array.isArray(subRes.value?._data)
        ? subRes.value._data
        : [];
    const subSubCategories =
      subSubRes.status === 'fulfilled' && Array.isArray(subSubRes.value?._data)
        ? subSubRes.value._data
        : [];

    if (
      optRes.status === 'fulfilled' ||
      categories.length > 0
    ) {
      initialFilterData = {
        brands: Array.isArray(opt.brands) ? opt.brands : [],
        materials: Array.isArray(opt.materials) ? opt.materials : [],
        colours: Array.isArray(opt.colours) ? opt.colours : [],
        categoryTree: buildCategoryTree(categories, subCategories, subSubCategories),
      };
    }
  } catch (err) {
    initialError =
      err?.message || 'Unable to connect to the Livora catalogue server.';
  }

  return (
    <ProductsClient
      initialProducts={initialProducts}
      initialBaseUrl={initialBaseUrl}
      initialPaginate={initialPaginate}
      initialError={initialError}
      initialFilterData={initialFilterData}
    />
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <Suspense fallback={<ProductsPageSkeleton />}>
      <ProductsContent searchParams={searchParams} />
    </Suspense>
  );
}
