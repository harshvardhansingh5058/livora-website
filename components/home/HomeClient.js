'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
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
import Reveal from '@/components/ui/Reveal';
import ErrorState from '@/components/ui/ErrorState';
import EmptyState from '@/components/ui/EmptyState';
import Container from '@/components/ui/Container';

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal'),
  { ssr: false }
);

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
      <section className="livora-outer py-10 md:py-16">
        <Container>
          <ErrorState
            title="Unable to load catalogue"
            message={error}
            onRetry={handleRetry}
          />
        </Container>
      </section>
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
      <section className="livora-outer py-10 md:py-16">
        <Container>
          <EmptyState
            title="Catalogue is empty"
            description="Published sliders, categories, and products will appear here."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        </Container>
      </section>
    );
  }

  return (
    <div className="w-full">
      {/* 1. Hero Slider */}
      <HeroSlider sliders={sliders} baseUrl={baseUrls.sliders} />

      {/* 2. Three Promo Cards */}
      <Reveal>
        <PromoCards
          categories={categories}
          featuredProducts={featured}
          bestSellingProducts={bestSelling}
          onSaleProducts={onSale}
          categoryBaseUrl={baseUrls.categories}
          productBaseUrl={baseUrls.products}
        />
      </Reveal>

      {/* 3. Tabbed Product Grid */}
      <Reveal delay={60}>
        <ProductTabsSection
          featured={featured}
          newArrivals={newArrivals}
          onSale={onSale}
          productBaseUrl={baseUrls.products}
          onQuickView={setQuickViewProduct}
        />
      </Reveal>

      {/* 4. Trending Collection Banner */}
      <Reveal delay={60}>
        <TrendingBanner
          product={newArrivals[0] || featured[0] || null}
          productBaseUrl={baseUrls.products}
        />
      </Reveal>

      {/* 5. Bestselling Products Carousel */}
      <Reveal delay={60}>
        <BestsellingCarousel
          products={bestSelling}
          productBaseUrl={baseUrls.products}
          onQuickView={setQuickViewProduct}
        />
      </Reveal>

      {/* 6. Features Strip */}
      <Reveal delay={60}>
        <WhyChooseUsSection items={whyChooseUs} baseUrl={baseUrls.whyChooseUs} />
      </Reveal>

      {/* 7. Testimonials Slider */}
      <Reveal delay={60}>
        <TestimonialsSlider
          testimonials={testimonials}
          baseUrl={baseUrls.testimonials}
        />
      </Reveal>

      {/* 8. FAQ Preview */}
      <Reveal delay={60}>
        <FaqPreviewSection faqs={faqs} />
      </Reveal>

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          baseUrl={baseUrls.products}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}
