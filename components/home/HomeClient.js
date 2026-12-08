'use client';

import { useState } from 'react';
import { fetchHomePayload } from '@/lib/homeApi';
import HeroSlider from '@/components/home/HeroSlider';
import PromoCards from '@/components/home/PromoCards';
import ProductTabsSection from '@/components/home/ProductTabsSection';
import TrendingBanner from '@/components/home/TrendingBanner';
import BestsellingCarousel from '@/components/home/BestsellingCarousel';
import WhyChooseUsSection from '@/components/home/WhyChooseUsSection';
import TestimonialsSlider from '@/components/home/TestimonialsSlider';
import FaqPreviewSection from '@/components/home/FaqPreviewSection';
import HomeSkeleton from '@/components/home/HomeSkeleton';
import QuickViewModal from '@/components/product/QuickViewModal';
import ErrorState from '@/components/ui/ErrorState';
import EmptyState from '@/components/ui/EmptyState';

export default function HomeClient({
  initialData,
  initialBaseUrls,
  initialError = '',
}) {
  const [homeData, setHomeData] = useState(initialData);
  const [baseUrls, setBaseUrls] = useState(initialBaseUrls);
  const [error, setError] = useState(initialError);
  const [retrying, setRetrying] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const handleRetry = async () => {
    setRetrying(true);
    setError('');
    const result = await fetchHomePayload();
    setHomeData(result.data);
    setBaseUrls(result.baseUrls);
    setError(result.error);
    setRetrying(false);
  };

  if (retrying) {
    return <HomeSkeleton />;
  }

  if (error && !homeData) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to Load Catalogue"
          message={error}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  const data = homeData || {};
  const sliders = Array.isArray(data.sliders) ? data.sliders : [];
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const featured = Array.isArray(data.featured_products) ? data.featured_products : [];
  const newArrivals = Array.isArray(data.new_arrivals) ? data.new_arrivals : [];
  const onSale = Array.isArray(data.on_sale_products) ? data.on_sale_products : [];
  const bestSelling = Array.isArray(data.best_selling_products)
    ? data.best_selling_products
    : [];
  const whyChooseUs = Array.isArray(data.why_choose_us) ? data.why_choose_us : [];
  const testimonials = Array.isArray(data.testimonials) ? data.testimonials : [];
  const faqs = Array.isArray(data.faqs) ? data.faqs : [];

  const hasAnyHomeContent =
    sliders.length > 0 ||
    categories.length > 0 ||
    featured.length > 0 ||
    newArrivals.length > 0 ||
    onSale.length > 0 ||
    bestSelling.length > 0 ||
    whyChooseUs.length > 0 ||
    testimonials.length > 0 ||
    faqs.length > 0;

  if (!hasAnyHomeContent) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Catalogue is currently empty"
          description="Add sliders, categories, and products in the admin panel to showcase them on the Livora home page."
          actionLabel="Browse Catalogue"
          actionHref="/products"
        />
      </div>
    );
  }

  return (
    <div className="space-y-14 pb-16">
      {/* 1. Hero Slider */}
      <HeroSlider sliders={sliders} baseUrl={baseUrls.sliders} />

      {/* 2. Three Promo Cards */}
      <PromoCards
        categories={categories}
        featuredProducts={featured}
        bestSellingProducts={bestSelling}
        onSaleProducts={onSale}
        categoryBaseUrl={baseUrls.categories}
        productBaseUrl={baseUrls.products}
      />

      {/* 3. Tabbed Product Grid (Featured / New Arrivals / Onsale) */}
      <ProductTabsSection
        featured={featured}
        newArrivals={newArrivals}
        onSale={onSale}
        productBaseUrl={baseUrls.products}
        onQuickView={setQuickViewProduct}
      />

      {/* 4. Trending Collection Banner */}
      <TrendingBanner
        product={newArrivals[0] || featured[0] || null}
        productBaseUrl={baseUrls.products}
      />

      {/* 5. Bestselling Products Carousel */}
      <BestsellingCarousel
        products={bestSelling}
        productBaseUrl={baseUrls.products}
        onQuickView={setQuickViewProduct}
      />

      {/* 6. Features Strip (/why-choose-us) */}
      <WhyChooseUsSection items={whyChooseUs} baseUrl={baseUrls.whyChooseUs} />

      {/* 7. Testimonials Slider */}
      <TestimonialsSlider
        testimonials={testimonials}
        baseUrl={baseUrls.testimonials}
      />

      {/* 8. FAQ Preview Accordion */}
      <FaqPreviewSection faqs={faqs} />

      <QuickViewModal
        product={quickViewProduct}
        baseUrl={baseUrls.products}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
