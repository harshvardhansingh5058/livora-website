'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFilter,
  faGrip,
  faList,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import api, { getApiErrorMessage } from '@/lib/api';
import { fetchCategoryTreeCached } from '@/lib/siteConfig';
import { useFocusTrap } from '@/lib/useFocusTrap';
import {
  buildProductsQueryString,
  getActiveFilterChips,
  getProductsPageTitle,
  parseProductsSearchParams,
  SORT_OPTIONS,
} from '@/lib/productsQuery';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import Pagination from '@/components/ui/Pagination';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import ProductCard from '@/components/product/ProductCard';
import FilterSidebar from '@/components/products/FilterSidebar';
import ProductListCard from '@/components/products/ProductListCard';

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal'),
  { ssr: false }
);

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
  const mobileFilterSheetRef = useRef(null);

  useFocusTrap(mobileFiltersOpen, mobileFilterSheetRef, () =>
    setMobileFiltersOpen(false)
  );

  const [initialQueryUsed] = useState(queryString);
  const [hasHydratedOnce, setHasHydratedOnce] = useState(false);

  useEffect(() => {
    if (initialFilterData) return undefined;
    let mounted = true;

    async function loadFilters() {
      const [optRes, tree] = await Promise.all([
        api.get('/filter-options').catch(() => null),
        fetchCategoryTreeCached(),
      ]);

      if (!mounted) return;

      if (optRes?.data?._status) {
        const opt = optRes.data._data || {};
        setBrands(Array.isArray(opt.brands) ? opt.brands : []);
        setMaterials(Array.isArray(opt.materials) ? opt.materials : []);
        setColours(Array.isArray(opt.colours) ? opt.colours : []);
      }

      setCategoryTree(tree);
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

  const mainContent = (
    <div className="space-y-6">
      {!hideChrome && <Breadcrumb items={breadcrumbItems} />}

      {!hideChrome && (
        <div className="border-b border-border pb-4 text-left flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
            {pageTitle}
          </h1>
          {!loading && (
            <p className="text-[13px] text-muted">
              {totalRecords} {totalRecords === 1 ? 'result' : 'results'}
            </p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <aside className="hidden lg:block lg:col-span-3 rounded-[2px] border border-border bg-white p-5 sticky top-20">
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

        <div className="lg:col-span-9 space-y-5">
          {/* Top Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-border bg-white px-4 py-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 lg:hidden cursor-pointer"
              >
                <FontAwesomeIcon icon={faFilter} className="h-3.5 w-3.5" />
                <span>Filters</span>
                {activeChips.length > 0 && (
                  <span className="rounded-[2px] bg-navy px-1.5 py-0.5 text-[12px] text-white">
                    {activeChips.length}
                  </span>
                )}
              </button>

              <p className="text-[13px] text-body">
                {loading ? (
                  'Loading products...'
                ) : totalRecords > 0 ? (
                  <>
                    Showing <span className="font-medium text-navy">{startItem}–{endItem}</span> of{' '}
                    <span className="font-medium text-navy">{totalRecords}</span>{' '}
                    {totalRecords === 1 ? 'product' : 'products'}
                  </>
                ) : (
                  '0 products found'
                )}
              </p>
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-select"
                  className="hidden sm:inline text-[13px] font-medium text-body"
                >
                  Sort:
                </label>
                <select
                  id="sort-select"
                  value={filters.sort}
                  onChange={(e) => updateFilters({ sort: e.target.value })}
                  className="h-10 rounded-[2px] border border-border bg-white px-3 text-[13px] text-navy focus:border-navy focus:outline-none cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value || 'default'} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div
                className="hidden sm:inline-flex items-center rounded-[2px] border border-border bg-white overflow-hidden"
                role="group"
                aria-label="View layout"
              >
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`flex h-10 w-10 items-center justify-center transition-colors duration-150 cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-navy text-white'
                      : 'text-body hover:text-navy'
                  }`}
                >
                  <FontAwesomeIcon icon={faGrip} className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`flex h-10 w-10 items-center justify-center border-l border-border transition-colors duration-150 cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-navy text-white'
                      : 'text-body hover:text-navy'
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
                  className="inline-flex items-center gap-2 rounded-[2px] border border-navy bg-white px-2.5 py-1 text-[12px] font-medium text-navy hover:bg-surface transition-colors duration-150 cursor-pointer"
                >
                  <span>{chip.label}</span>
                  <FontAwesomeIcon icon={faXmark} className="h-3 w-3 text-navy" />
                </button>
              ))}

              <button
                type="button"
                onClick={clearAllFilters}
                className="px-2 py-1 text-[13px] font-medium text-navy hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <ErrorState
              title="Unable to load products"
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
                  ? 'Clear or adjust filters to see more items.'
                  : emptyDescription || 'View other categories in the catalogue.'
              }
              actionLabel={hasActiveFilters ? 'Clear filters' : 'Browse Products'}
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
            <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-3">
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

          {!loading && !error && totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Product filters"
        >
          <div
            className="fixed inset-0 bg-navy/50"
            onClick={() => setMobileFiltersOpen(false)}
          />

          <div
            ref={mobileFilterSheetRef}
            tabIndex={-1}
            className="fixed inset-x-0 bottom-0 z-10 flex max-h-[85vh] flex-col rounded-t-[2px] border-t border-border bg-white focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="font-serif text-[16px] font-bold text-navy">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-5">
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

            <div className="flex items-center gap-3 border-t border-border bg-white px-4 py-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="h-10 rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-navy cursor-pointer"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 h-10 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
              >
                Show Results ({totalRecords})
              </button>
            </div>
          </div>
        </div>
      )}

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          baseUrl={baseUrl}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );

  if (hideChrome) {
    return mainContent;
  }

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container>{mainContent}</Container>
    </section>
  );
}
