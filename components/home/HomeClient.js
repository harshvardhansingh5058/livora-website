'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { fetchHomePayload } from '@/lib/homeApi';
import HeroRoomTour from '@/components/home/HeroRoomTour';
import RoomsWalkthrough from '@/components/home/RoomsWalkthrough';
import PickedThisWeek from '@/components/home/PickedThisWeek';
import MaterialsShowcase from '@/components/home/MaterialsShowcase';
import FeaturedProductsSection from '@/components/home/FeaturedProductsSection';
import TestimonialsSlider from '@/components/home/TestimonialsSlider';
import FaqPreviewSection from '@/components/home/FaqPreviewSection';
import HomeSkeleton from '@/components/home/HomeSkeleton';
import ErrorState from '@/components/ui/ErrorState';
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

  const data = homeData || {};
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const testimonials = Array.isArray(data.testimonials) ? data.testimonials : [];
  const faqs = Array.isArray(data.faqs) ? data.faqs : [];

  const pickedProducts = useMemo(() => {
    const pools = [
      ...(Array.isArray(data.featured_products) ? data.featured_products : []),
      ...(Array.isArray(data.new_arrivals) ? data.new_arrivals : []),
      ...(Array.isArray(data.best_selling_products)
        ? data.best_selling_products
        : []),
      ...(Array.isArray(data.on_sale_products) ? data.on_sale_products : []),
    ];
    const seen = new Set();
    const unique = [];
    for (const item of pools) {
      if (!item?._id || seen.has(item._id)) continue;
      seen.add(item._id);
      unique.push(item);
    }
    return unique;
  }, [
    data.featured_products,
    data.new_arrivals,
    data.best_selling_products,
    data.on_sale_products,
  ]);

  if (retrying) {
    return <HomeSkeleton />;
  }

  if (error && !homeData) {
    return (
      <section className="livora-outer bg-[#FAF6EE] py-12 md:py-20">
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

  return (
    <div className="w-full bg-[#FAF6EE]">
      {/* 1. Living Room Hero with 3 "+" Hotspots */}
      <HeroRoomTour products={pickedProducts} />

      {/* 2. Horizontal Room Tour (Living, Bedroom, Dining, Study) */}
      <RoomsWalkthrough categories={categories} />

      {/* 3. Picked for This Week (Uneven Grid, hidden if empty) */}
      <PickedThisWeek
        products={pickedProducts}
        baseUrl={baseUrls?.products || ''}
        onQuickView={setQuickViewProduct}
      />

      {/* 4. Interactive Materials & Finishes */}
      <MaterialsShowcase />

      {/* 5. Featured Products Showcase */}
      <FeaturedProductsSection onQuickView={setQuickViewProduct} />

      {/* 6. One Large Serif Customer Quote (hidden if empty) */}
      <TestimonialsSlider testimonials={testimonials} />

      {/* 6. Compact FAQ (hidden if empty) */}
      <FaqPreviewSection faqs={faqs} />

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          baseUrl={baseUrls?.products || ''}
          isOpen={Boolean(quickViewProduct)}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
}
