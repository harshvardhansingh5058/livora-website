'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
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
import ErrorState from '@/components/ui/ErrorState';
import EmptyState from '@/components/ui/EmptyState';
import Container from '@/components/ui/Container';

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal'),
  { ssr: false }
);

function SectionReveal({ children }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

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
      {/* 1. Hero Room Showcase */}
      <HeroSlider sliders={sliders} baseUrl={baseUrls.sliders} />

      {/* 2. Shop by Category (Uneven Editorial Grid) */}
      <SectionReveal>
        <PromoCards
          categories={categories}
          featuredProducts={featured}
          bestSellingProducts={bestSelling}
          onSaleProducts={onSale}
          categoryBaseUrl={baseUrls.categories}
          productBaseUrl={baseUrls.products}
        />
      </SectionReveal>

      {/* 3. Featured / Arrivals / Sale Products */}
      <SectionReveal>
        <ProductTabsSection
          featured={featured}
          newArrivals={newArrivals}
          onSale={onSale}
          productBaseUrl={baseUrls.products}
          onQuickView={setQuickViewProduct}
        />
      </SectionReveal>

      {/* 4. Room Story Split Section */}
      <SectionReveal>
        <TrendingBanner
          product={newArrivals[0] || featured[0] || null}
          productBaseUrl={baseUrls.products}
        />
      </SectionReveal>

      {/* 5. Bestselling Carousel */}
      <SectionReveal>
        <BestsellingCarousel
          products={bestSelling}
          productBaseUrl={baseUrls.products}
          onQuickView={setQuickViewProduct}
        />
      </SectionReveal>

      {/* 6. Brand & Craft Section */}
      <SectionReveal>
        <WhyChooseUsSection items={whyChooseUs} baseUrl={baseUrls.whyChooseUs} />
      </SectionReveal>

      {/* 7. Customer Notes */}
      <SectionReveal>
        <TestimonialsSlider
          testimonials={testimonials}
          baseUrl={baseUrls.testimonials}
        />
      </SectionReveal>

      {/* 8. FAQ Preview */}
      <SectionReveal>
        <FaqPreviewSection faqs={faqs} />
      </SectionReveal>

      {/* 9. Closing Call to Action */}
      <SectionReveal>
        <section className="livora-outer border-t-2 border-navy bg-[#F5ECDC]/60 py-14 md:py-20">
          <Container>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between text-left">
              <div className="max-w-xl space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
                  Visit or Order Online
                </p>
                <h2 className="font-serif text-[28px] sm:text-[34px] font-bold text-navy leading-[1.15]">
                  Need dimensions or finish samples?
                </h2>
                <p className="text-[14px] text-body leading-[1.6]">
                  Browse the full furniture catalogue or write to our team for
                  wood tone guidance and delivery dates.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 shrink-0">
                <Link
                  href="/products"
                  className="inline-flex h-11 items-center justify-center bg-navy px-7 text-[11px] font-bold uppercase tracking-[0.9px] text-[#F5ECDC] hover:bg-navy-hover transition-colors duration-150"
                >
                  Browse Catalogue
                </Link>
                <Link
                  href="/contact-us"
                  className="inline-flex h-11 items-center justify-center border border-navy bg-white px-7 text-[11px] font-bold uppercase tracking-[0.9px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                >
                  Contact Team
                </Link>
              </div>
            </div>
          </Container>
        </section>
      </SectionReveal>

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
