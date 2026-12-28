'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEye,
  faFilter,
  faGrip,
  faHeart as faHeartSolid,
  faList,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import api, { getApiErrorMessage } from '@/lib/api';
import { formatPrice, getProductPricing } from '@/lib/format';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { fetchCategoryTreeCached } from '@/lib/siteConfig';
import { useFocusTrap } from '@/lib/useFocusTrap';
import { useWishlist } from '@/context/WishlistContext';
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
import { Skeleton } from '@/components/ui/Skeleton';
import FilterSidebar from '@/components/products/FilterSidebar';
import ProductListCard from '@/components/products/ProductListCard';

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal'),
  { ssr: false }
);

function CatalogGridCard({ product, baseUrl = '', onQuickView }) {
  const prefersReducedMotion = useReducedMotion();
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  const { displayPrice, originalPrice, discountPercent } =
    getProductPricing(product);

  const isOutOfStock =
    product.in_stock === false ||
    (typeof product.stock === 'number' && product.stock <= 0);

  const wishlisted = isInWishlist(product._id);
  const isToggling = togglingIds.includes(String(product._id));

  const categoryName =
    product.sub_sub_category_id?.name ||
    product.sub_category_id?.name ||
    product.parent_category_id?.name ||
    'Furniture';

  const productHref = product.slug
    ? `/product-details/${product.slug}`
    : '/products';
  const resolvedImage = imgError
    ? PLACEHOLDER_IMAGE
    : imageUrl(baseUrl, product.image);

  return (
    <motion.article
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
      whileInView={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col text-left"
    >
      {/* Sharp Editorial Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-border/80 bg-surface">
        <Link href={productHref} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={product.name || 'Furniture product'}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Subtle status label */}
        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 border border-border bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-navy">
            Sold out
          </span>
        ) : discountPercent > 0 ? (
          <span className="absolute left-2.5 top-2.5 bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-white">
            -{discountPercent}%
          </span>
        ) : null}

        {/* Minimal corner actions */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            disabled={isToggling}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
              wishlisted
                ? 'border-navy bg-navy text-white'
                : 'border-border bg-white text-navy hover:border-navy'
            }`}
          >
            <FontAwesomeIcon
              icon={wishlisted ? faHeartSolid : faHeartRegular}
              className="h-3.5 w-3.5"
            />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickView?.(product);
            }}
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
            className="hidden md:flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-navy opacity-0 transition-opacity duration-150 hover:border-navy group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
          >
            <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Left-aligned Editorial Product Info */}
      <div className="flex flex-1 flex-col justify-between gap-1.5 pt-3">
        <div className="space-y-1">
          <p className="text-[11px] font-medium uppercase tracking-[0.7px] text-muted truncate">
            {categoryName}
          </p>
          <h3 className="font-serif text-[15px] md:text-[16px] font-bold text-navy leading-[1.3] line-clamp-2">
            <Link href={productHref} className="hover:underline">
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[14px] font-bold text-navy">
              {formatPrice(displayPrice)}
            </span>
            {originalPrice !== null && (
              <span className="text-[12px] text-muted line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>

          <Link
            href={productHref}
            aria-label={`View ${product.name}`}
            className="hidden sm:inline text-[12px] text-muted transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-navy"
          >
            &rarr;
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function CatalogGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-8 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="space-y-3">
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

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
  const [desktopFiltersOpen, setDesktopFiltersOpen] = useState(true);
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
        <div className="border-t-2 border-navy border-b border-border py-5 text-left flex flex-wrap items-baseline justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted">
              Catalogue
            </p>
            <h1 className="font-serif text-[28px] md:text-[34px] font-bold text-navy leading-[1.15]">
              {pageTitle}
            </h1>
          </div>
          {!loading && (
            <p className="text-[13px] text-muted tabular-nums">
              {totalRecords} {totalRecords === 1 ? 'item' : 'items'}
            </p>
          )}
        </div>
      )}

      {/* Open Editorial Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
          <div className="flex items-center gap-4">
            {/* Mobile Filter Trigger */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex h-9 items-center gap-2 border border-navy bg-white px-3.5 text-[11px] font-bold uppercase tracking-[0.8px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 lg:hidden cursor-pointer"
            >
              <FontAwesomeIcon icon={faFilter} className="h-3 w-3" />
              <span>Filters</span>
              {activeChips.length > 0 && (
                <span className="rounded-full bg-navy px-1.5 py-0.5 text-[10px] leading-none text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            {/* Desktop Filter Toggle */}
            <button
              type="button"
              onClick={() => setDesktopFiltersOpen((prev) => !prev)}
              aria-expanded={desktopFiltersOpen}
              className="hidden lg:inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.9px] text-navy hover:opacity-75 transition-opacity duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faFilter} className="h-3 w-3" />
              <span>{desktopFiltersOpen ? 'Hide Filters' : 'Show Filters'}</span>
              {activeChips.length > 0 && (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-navy px-1 text-[10px] font-bold leading-none text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <span className="hidden sm:inline h-3.5 w-[1px] bg-border" aria-hidden="true" />

            <p className="text-[13px] text-muted">
              {loading ? (
                'Loading...'
              ) : totalRecords > 0 ? (
                <>
                  Showing{' '}
                  <span className="font-medium text-navy tabular-nums">
                    {startItem}&ndash;{endItem}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium text-navy tabular-nums">
                    {totalRecords}
                  </span>
                </>
              ) : (
                '0 products'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="hidden sm:inline text-[11px] font-bold uppercase tracking-[0.8px] text-muted"
              >
                Sort
              </label>
              <select
                id="sort-select"
                value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="h-9 border-b border-navy/40 bg-transparent pr-6 text-[13px] font-medium text-navy focus:border-navy focus:outline-none cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value || 'default'} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div
              className="hidden sm:inline-flex items-center border border-border bg-white overflow-hidden"
              role="group"
              aria-label="View layout"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`flex h-9 w-9 items-center justify-center transition-colors duration-150 cursor-pointer ${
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
                className={`flex h-9 w-9 items-center justify-center border-l border-border transition-colors duration-150 cursor-pointer ${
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
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => removeChip(chip.clearKeys)}
                className="inline-flex items-center gap-2 border border-navy/30 bg-surface px-2.5 py-1 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
              >
                <span>{chip.label}</span>
                <FontAwesomeIcon icon={faXmark} className="h-2.5 w-2.5 text-navy" />
              </button>
            ))}

            <button
              type="button"
              onClick={clearAllFilters}
              className="px-2 py-1 text-[12px] font-medium text-navy underline underline-offset-4 hover:opacity-75 cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Main Content Split */}
      <div
        className={`grid grid-cols-1 gap-8 items-start ${
          desktopFiltersOpen ? 'lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-10' : ''
        }`}
      >
        {desktopFiltersOpen && (
          <aside className="hidden lg:block sticky top-20 pr-6 border-r border-border">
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
        )}

        <div className="space-y-8 min-w-0">
          {loading ? (
            <CatalogGridSkeleton count={6} />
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
            <div>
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
            <div
              className={`grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10 ${
                desktopFiltersOpen ? 'lg:grid-cols-3' : 'md:grid-cols-3 lg:grid-cols-4'
              }`}
            >
              {products.map((product) => (
                <CatalogGridCard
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
            className="fixed inset-x-0 bottom-0 z-10 flex max-h-[85vh] flex-col border-t-2 border-navy bg-white focus:outline-none"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <h2 className="font-serif text-[16px] font-bold text-navy">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center border border-border bg-white text-navy cursor-pointer"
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

            <div className="flex items-center gap-3 border-t border-border bg-white px-5 py-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="h-10 border border-navy bg-white px-4 text-[11px] font-bold uppercase tracking-[0.6px] text-navy cursor-pointer"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex-1 h-10 bg-navy px-5 text-[11px] font-bold uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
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
    <section className="livora-outer py-8 md:py-12">
      <Container>{mainContent}</Container>
    </section>
  );
}
