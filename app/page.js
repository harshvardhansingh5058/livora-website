'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faAward,
  faChevronLeft,
  faChevronRight,
  faShieldHalved,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons';
import api, { getApiErrorMessage } from '@/lib/api';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import ProductCard from '@/components/product/ProductCard';
import QuickViewModal from '@/components/product/QuickViewModal';
import { ProductGridSkeleton } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';

const TABS = [
  { key: 'featured_products', label: 'Featured', queryParam: { is_featured: true } },
  { key: 'new_arrivals', label: 'New Arrivals', queryParam: { is_new_arrivals: true } },
  { key: 'on_sale_products', label: 'Onsale', queryParam: { is_on_sale: true } },
];

const FALLBACK_COLLECTIONS = [
  {
    name: 'Living Room Collection',
    subtitle: 'Handcrafted Sofas & Loungers',
    slug: 'living',
  },
  {
    name: 'Dining & Tables',
    subtitle: 'Solid Sheesham Craftsmanship',
    slug: 'dining',
  },
  {
    name: 'Accent Chair Collection',
    subtitle: 'Warm Minimalist Seating',
    slug: 'chairs',
  },
];

const DEFAULT_HIGHLIGHTS = [
  {
    icon: faAward,
    heading: 'Solid Timber Craftsmanship',
    description: 'Seasoned hardwood frames finished by skilled artisans for lasting strength.',
  },
  {
    icon: faTruckFast,
    heading: 'Pan-India Delivery',
    description: 'Carefully packaged white-glove transit to homes across major cities.',
  },
  {
    icon: faShieldHalved,
    heading: 'Curated Quality Assurance',
    description: 'Every piece undergoes multi-point inspection before dispatch.',
  },
];

export default function HomePage() {
  const [homeData, setHomeData] = useState(null);
  const [sliders, setSliders] = useState([]);
  const [sliderBaseUrl, setSliderBaseUrl] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryBaseUrl, setCategoryBaseUrl] = useState('');
  const [productBaseUrl, setProductBaseUrl] = useState('');

  const [activeSlide, setActiveSlide] = useState(0);
  const [activeTab, setActiveTab] = useState('featured_products');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const loadHome = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [homeRes, sliderRes, catRes, prodRes] = await Promise.all([
        api.get('/home'),
        api.get('/sliders', { params: { limit: 6 } }),
        api.get('/categories', { params: { limit: 3 } }),
        api.get('/products', { params: { limit: 1 } }),
      ]);

      if (homeRes.data?._status) {
        setHomeData(homeRes.data._data || {});
      }
      if (sliderRes.data?._status) {
        setSliders(Array.isArray(sliderRes.data._data) ? sliderRes.data._data : []);
        setSliderBaseUrl(sliderRes.data._baseUrl || '');
      }
      if (catRes.data?._status) {
        setCategories(Array.isArray(catRes.data._data) ? catRes.data._data : []);
        setCategoryBaseUrl(catRes.data._baseUrl || '');
      }
      if (prodRes.data?._status) {
        setProductBaseUrl(prodRes.data._baseUrl || '');
      }
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Could not connect to the Livora catalogue server. Please ensure the backend is running on port 8000.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

  useEffect(() => {
    if (sliders.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sliders.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [sliders.length]);

  const activeProducts = homeData?.[activeTab] || [];

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Banner / Slider */}
      <section className="relative overflow-hidden bg-navy text-white">
        {sliders.length > 0 ? (
          <div className="relative min-h-[420px] sm:min-h-[480px] flex items-center">
            <img
              src={imageUrl(sliderBaseUrl, sliders[activeSlide]?.image)}
              alt={sliders[activeSlide]?.name || 'Livora Featured Furniture'}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
              className="absolute inset-0 h-full w-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/80 to-navy/35" />

            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="max-w-xl space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cream">
                  New Season Catalogue
                </p>
                <h1 className="font-serif text-4xl font-bold leading-tight text-white sm:text-5xl">
                  {sliders[activeSlide]?.name || 'Timeless Living Spaces'}
                </h1>
                <p className="text-base text-white/85 leading-relaxed">
                  Explore thoughtfully crafted sofas, solid-wood tables, and accent
                  seating tailored for modern Indian homes.
                </p>
                <div className="pt-2">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-lg border border-cream bg-brown px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-cream hover:text-navy transition-colors"
                  >
                    <span>Explore Catalogue</span>
                    <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {sliders.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((prev) => (prev - 1 + sliders.length) % sliders.length)
                  }
                  aria-label="Previous slide"
                  className="absolute left-4 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-brown transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSlide((prev) => (prev + 1) % sliders.length)}
                  aria-label="Next slide"
                  className="absolute right-4 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-brown transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
              <div className="space-y-5">
                <span className="inline-block rounded-full border border-cream/30 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cream">
                  Curated Furniture Catalogue
                </span>
                <h1 className="font-serif text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-[54px]">
                  Sofa Sets &amp; Living Room Craft
                </h1>
                <p className="max-w-lg text-base text-white/80 leading-relaxed">
                  Get the perfect centrepiece for your home today. Browse heirloom-grade
                  teak, sheesham, and upholstered designs at Livora.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/products"
                    className="inline-flex items-center gap-2 rounded-lg bg-brown px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-cream hover:text-navy transition-colors"
                  >
                    <span>Browse Collection</span>
                    <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:border-cream hover:text-cream transition-colors"
                  >
                    <span>Our Story</span>
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-6 text-center">
                <img
                  src={PLACEHOLDER_IMAGE}
                  alt="Livora furniture showcase"
                  className="mx-auto h-64 w-full rounded-xl object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 3-Column Category Highlight Cards (matches reference screenshot 2) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {(categories.length > 0 ? categories : FALLBACK_COLLECTIONS).map((cat, idx) => {
            const href = cat.slug ? `/categories/${cat.slug}` : '/products';
            const hasApiImage = Boolean(cat.image);

            return (
              <Link
                key={cat._id || idx}
                href={href}
                className="group relative overflow-hidden rounded-xl border border-sage bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-brown hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-cream-soft">
                  <img
                    src={
                      hasApiImage
                        ? imageUrl(categoryBaseUrl, cat.image)
                        : PLACEHOLDER_IMAGE
                    }
                    alt={cat.name}
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brown">
                    {cat.subtitle || 'Design Collection'}
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-bold text-navy group-hover:text-brown transition-colors">
                    {cat.name}
                  </h2>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Tabbed Products Section: Featured / New Arrivals / Onsale */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col items-center gap-4">
          <div className="text-center space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
              Our Catalogue
            </p>
            <h2 className="font-serif text-3xl font-bold text-navy">
              Curated Pieces for Every Room
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Product collections"
            className="inline-flex flex-wrap items-center justify-center rounded-lg border border-sage bg-white p-1 shadow-xs"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.key)}
                  className={`rounded-md px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-navy text-white'
                      : 'text-navy/75 hover:text-brown'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : error ? (
          <ErrorState
            title="Catalogue Unavailable"
            message={error}
            onRetry={loadHome}
          />
        ) : activeProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {activeProducts.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                baseUrl={productBaseUrl}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No products in this tab yet"
            description="Products marked as Featured, New Arrivals, or On Sale in the backend will appear here automatically."
            actionLabel="View All Products"
            actionHref="/products"
          />
        )}
      </section>

      {/* Why Choose Livora Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-sage bg-white p-8 shadow-xs">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {DEFAULT_HIGHLIGHTS.map((item, idx) => (
              <div key={idx} className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream text-brown">
                  <FontAwesomeIcon icon={item.icon} className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-navy">
                    {item.heading}
                  </h3>
                  <p className="mt-1 text-sm text-navy/75 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <QuickViewModal
        product={quickViewProduct}
        baseUrl={productBaseUrl}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
