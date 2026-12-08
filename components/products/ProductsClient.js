'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFilter,
  faGrip,
  faList,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import api, { getApiErrorMessage } from '@/lib/api';
import { buildCategoryTree } from '@/lib/siteConfig';
import {
  buildProductsQueryString,
  getActiveFilterChips,
  getProductsPageTitle,
  parseProductsSearchParams,
  SORT_OPTIONS,
} from '@/lib/productsQuery';
import Breadcrumb from '@/components/ui/Breadcrumb';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import Pagination from '@/components/ui/Pagination';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import ProductCard from '@/components/product/ProductCard';
import QuickViewModal from '@/components/product/QuickViewModal';
import FilterSidebar from '@/components/products/FilterSidebar';
import ProductListCard from '@/components/products/ProductListCard';

export default function ProductsClient({
  initialProducts = null,
  initialBaseUrl = '',
  initialPaginate = null,
  initialError = '',
  initialFilterData = null,
  lockedScope = null,
  basePath = '/products',
  hideChrome = false,
  manageDocumentTitle = true,
  emptyTitle = '',
  emptyDescription = '',
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const filters = useMemo(() => {
    const parsed = parseProductsSearchParams(searchParams);
    return lockedScope ? { ...parsed, ...lockedScope } : parsed;
  }, [searchParams, lockedScope]);

  const queryString = useMemo(
    () => buildProductsQueryString(filters),
    [filters]
  );

  const [products, setProducts] = useState(initialProducts || []);
  const [baseUrl, setBaseUrl] = useState(initialBaseUrl);
  const [paginate, setPaginate] = useState(
    initialPaginate || { current_page: 1, total_page: 1, total_records: 0 }
  );
  const [loading, setLoading] = useState(initialProducts === null && !initialError);
  const [error, setError] = useState(initialError);

  const [categoryTree, setCategoryTree] = useState(
    initialFilterData?.categoryTree || []
  );
  const [brands, setBrands] = useState(initialFilterData?.brands || []);
  const [materials, setMaterials] = useState(initialFilterData?.materials || []);
  const [colours, setColours] = useState(initialFilterData?.colours || []);

  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Track whether we should skip the very first client fetch if SSR already provided exact data
  const [initialQueryUsed] = useState(queryString);
  const [hasHydratedOnce, setHasHydratedOnce] = useState(false);

  // Fetch filter options + 3-level category tree if not preloaded
  useEffect(() => {
    if (initialFilterData) return undefined;
    let mounted = true;

    async function loadFilters() {
      const [optRes, catRes, subRes, subSubRes] = await Promise.allSettled([
        api.get('/filter-options'),
        api.get('/categories', { params: { limit: 50 } }),
        api.get('/sub-categories', { params: { limit: 150 } }),
        api.get('/sub-sub-categories', { params: { limit: 300 } }),
      ]);

      if (!mounted) return;

      if (optRes.status === 'fulfilled' && optRes.value?.data?._status) {
        const opt = optRes.value.data._data || {};
        setBrands(Array.isArray(opt.brands) ? opt.brands : []);
        setMaterials(Array.isArray(opt.materials) ? opt.materials : []);
        setColours(Array.isArray(opt.colours) ? opt.colours : []);
      }

      const categories =
        catRes.status === 'fulfilled' && Array.isArray(catRes.value?.data?._data)
          ? catRes.value.data._data
          : [];
      const subCategories =
        subRes.status === 'fulfilled' && Array.isArray(subRes.value?.data?._data)
          ? subRes.value.data._data
          : [];
      const subSubCategories =
        subSubRes.status === 'fulfilled' && Array.isArray(subSubRes.value?.data?._data)
          ? subSubRes.value.data._data
          : [];

      setCategoryTree(buildCategoryTree(categories, subCategories, subSubCategories));
    }

    loadFilters();
    return () => {
      mounted = false;
    };
  }, [initialFilterData]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');

    const apiParams = {};
    for (const [key, val] of Object.entries(filters)) {
      if (val !== '' && val !== undefined && val !== null) {
        apiParams[key] = val;
      }
    }

    try {
      const { data } = await api.get('/products', { params: apiParams });
      if (data?._status) {
        setProducts(Array.isArray(data._data) ? data._data : []);
        setBaseUrl(data._baseUrl || '');
        setPaginate(
          data._paginate || { current_page: filters.page, total_page: 1, total_records: 0 }
        );
      } else {
        setError(data?._message || 'Failed to load products.');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load products right now.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!hasHydratedOnce) {
      setHasHydratedOnce(true);
      if (queryString === initialQueryUsed && initialProducts !== null) {
        return;
      }
    }
    fetchProducts();
  }, [queryString, hasHydratedOnce, initialQueryUsed, initialProducts, fetchProducts]);

  // Lock body scroll when mobile filter bottom sheet is open
  useEffect(() => {
    if (!mobileFiltersOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileFiltersOpen]);

  const pageTitle = useMemo(
    () => getProductsPageTitle(filters, categoryTree),
    [filters, categoryTree]
  );

  useEffect(() => {
    if (!manageDocumentTitle) return;
    const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';
    document.title = `${pageTitle} | ${siteName}`;
  }, [pageTitle, manageDocumentTitle]);

  const lockedKeys = useMemo(
    () => (lockedScope ? Object.keys(lockedScope) : []),
    [lockedScope]
  );

  const activeChips = useMemo(
    () =>
      getActiveFilterChips(filters, {
        brands,
        materials,
        colours,
        categoryTree,
      }).filter((chip) => !lockedKeys.includes(chip.key)),
    [filters, brands, materials, colours, categoryTree, lockedKeys]
  );

  const hasActiveFilters = activeChips.length > 0;

  const buildScopedHref = useCallback(
    (nextFilters) => {
      const cleaned = { ...nextFilters };
      for (const k of lockedKeys) {
        delete cleaned[k];
      }
      const qs = buildProductsQueryString(cleaned);
      return qs ? `${basePath}?${qs}` : basePath;
    },
    [lockedKeys, basePath]
  );

  const updateFilters = useCallback(
    (patch) => {
      const nextFilters = {
        ...filters,
        ...patch,
        page: 1,
      };
      router.push(buildScopedHref(nextFilters));
    },
    [filters, router, buildScopedHref]
  );

  const removeChip = useCallback(
    (clearKeys) => {
      const patch = {};
      for (const k of clearKeys) {
        if (!lockedKeys.includes(k)) {
          patch[k] = '';
        }
      }
      updateFilters(patch);
    },
    [updateFilters, lockedKeys]
  );

  const clearAllFilters = useCallback(() => {
    setMobileFiltersOpen(false);
    router.push(basePath);
  }, [router, basePath]);

  const handlePageChange = useCallback(
    (nextPage) => {
      router.push(
        buildScopedHref({
          ...filters,
          page: nextPage,
        })
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [filters, router, buildScopedHref]
  );

  const totalRecords = Number(paginate?.total_records) || 0;
  const currentPage = Number(paginate?.current_page) || 1;
  const totalPages = Number(paginate?.total_page) || 1;
  const startItem = totalRecords > 0 ? (currentPage - 1) * filters.limit + 1 : 0;
  const endItem = Math.min(currentPage * filters.limit, totalRecords);

  const breadcrumbItems =
    pageTitle === 'All Products'
      ? [{ label: 'Products' }]
      : [{ label: 'Products', href: '/products' }, { label: pageTitle }];

  return (
    <div
      className={
        hideChrome
          ? 'space-y-6'
          : 'mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-6'
      }
    >
      {!hideChrome && <Breadcrumb items={breadcrumbItems} />}

      {/* Page Title */}
      {!hideChrome && (
        <div className="border-b border-sage pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Livora Catalogue
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
            {pageTitle}
          </h1>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 rounded-xl border border-sage bg-white p-5 shadow-xs sticky top-20">
          <FilterSidebar
            filters={filters}
            lockedScope={lockedScope}
            categoryTree={categoryTree}
            brands={brands}
            materials={materials}
            colours={colours}
            hasActiveFilters={hasActiveFilters}
            onUpdateFilters={updateFilters}
            onClearAll={clearAllFilters}
          />
        </aside>

        {/* Right Product Area */}
        <div className="lg:col-span-9 space-y-5">
          {/* Top Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage bg-white px-4 py-3 shadow-xs">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-navy bg-white px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-navy hover:text-white transition-colors lg:hidden cursor-pointer"
              >
                <FontAwesomeIcon icon={faFilter} className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeChips.length > 0 && (
                  <span className="flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brown px-1 text-[11px] text-white">
                    {activeChips.length}
                  </span>
                )}
              </button>

              <p className="text-sm text-navy/75">
                {loading ? (
                  'Loading products...'
                ) : totalRecords > 0 ? (
                  <>
                    Showing <span className="font-semibold text-navy">{startItem}–{endItem}</span> of{' '}
                    <span className="font-semibold text-navy">{totalRecords}</span>{' '}
                    {totalRecords === 1 ? 'product' : 'products'}
                  </>
                ) : (
                  '0 products found'
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              {/* Sort Dropdown */}
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="hidden sm:inline text-xs font-semibold uppercase tracking-wider text-navy/65">
                  Sort by:
                </label>
                <select
                  id="sort-select"
                  value={filters.sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="rounded-lg border border-sage bg-cream-soft/40 px-3 py-1.5 text-sm text-navy focus:border-brown focus:bg-white focus:outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value || 'default'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grid / List Toggle */}
              <div
                className="hidden sm:inline-flex items-center rounded-lg border border-sage bg-cream-soft/40 p-0.5"
                role="group"
                aria-label="View layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-navy text-white'
                      : 'text-navy/70 hover:text-brown'
                  }`}
                >
                  <FontAwesomeIcon icon={faGrip} className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-navy text-white'
                      : 'text-navy/70 hover:text-brown'
                  }`}
                >
                  <FontAwesomeIcon icon={faList} className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Chips */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => removeChip(chip.clearKeys)}
                  className="inline-flex items-center gap-2 rounded-full border border-sage bg-white px-3 py-1 text-xs font-medium text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <FontAwesomeIcon icon={faXmark} className="h-3 w-3 text-navy/60" />
                </button>
              ))}

              <button
                type="button"
                onClick={clearAllFilters}
                className="px-2 py-1 text-xs font-semibold text-brown hover:text-navy underline underline-offset-2 cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {/* Product Results */}
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <ErrorState
              title="Unable to Load Products"
              message={error}
              onRetry={fetchProducts}
            />
          ) : products.length === 0 ? (
            <EmptyState
              title={
                hasActiveFilters
                  ? 'No products match your filters'
                  : emptyTitle || 'No products found'
              }
              description={
                hasActiveFilters
                  ? 'Try adjusting your search or clearing some filters to see more furniture pieces.'
                  : emptyDescription || 'Explore other collections in our furniture catalogue.'
              }
              actionLabel={hasActiveFilters ? 'Clear filters' : 'Browse All Products'}
              actionHref={hasActiveFilters ? undefined : '/products'}
              onAction={hasActiveFilters ? clearAllFilters : undefined}
            />
          ) : viewMode === 'list' ? (
            <div className="space-y-4">
              {products.map((product) => (
                <ProductListCard
                  key={product._id}
                  product={product}
                  baseUrl={baseUrl}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  baseUrl={baseUrl}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && !error && totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
        >
          <div
            className="fixed inset-0 bg-navy/60 backdrop-blur-xs"
            onClick={() => setMobileFiltersOpen(false)}
          />

          <div className="fixed inset-x-0 bottom-0 z-10 flex max-h-[85vh] flex-col rounded-t-2xl border-t border-sage bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-sage px-5 py-4 bg-cream-soft rounded-t-2xl">
              <h2 className="font-serif text-lg font-bold text-navy">
                Filter Products
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-sage bg-white text-navy hover:text-brown cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FilterSidebar
                filters={filters}
                lockedScope={lockedScope}
                categoryTree={categoryTree}
                brands={brands}
                materials={materials}
                colours={colours}
                hasActiveFilters={hasActiveFilters}
                onUpdateFilters={updateFilters}
                onClearAll={clearAllFilters}
              />
            </div>

            <div className="flex items-center gap-3 border-t border-sage bg-cream-soft/70 px-5 py-3.5">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="rounded-lg border border-sage bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-brown cursor-pointer"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 rounded-lg bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-brown transition-colors cursor-pointer"
              >
                Show Results ({totalRecords})
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickViewProduct}
        baseUrl={baseUrl}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
