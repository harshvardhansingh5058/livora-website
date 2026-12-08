'use client';

import { useState } from 'react';
import Link from 'next/link';
import { fetchAboutData } from '@/lib/contentApi';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import WhyChooseUsSection from '@/components/home/WhyChooseUsSection';
import TestimonialsSlider from '@/components/home/TestimonialsSlider';

export function AboutPageSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-10">
        <Skeleton className="h-5 w-40" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
        <Skeleton className="h-48 w-full" />
      </Container>
    </section>
  );
}

export default function AboutClient({
  initialWhyChooseUs = [],
  initialWhyBaseUrl = '',
  initialTestimonials = [],
  initialTestimonialBaseUrl = '',
  initialError = '',
}) {
  const [whyChooseUs, setWhyChooseUs] = useState(initialWhyChooseUs);
  const [whyBaseUrl, setWhyBaseUrl] = useState(initialWhyBaseUrl);
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [testimonialBaseUrl, setTestimonialBaseUrl] = useState(
    initialTestimonialBaseUrl
  );
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  const handleRetry = async () => {
    setLoading(true);
    const result = await fetchAboutData();
    setWhyChooseUs(result.whyChooseUs);
    setWhyBaseUrl(result.whyBaseUrl);
    setTestimonials(result.testimonials);
    setTestimonialBaseUrl(result.testimonialBaseUrl);
    setError(result.error);
    setLoading(false);
  };

  if (loading) {
    return <AboutPageSkeleton />;
  }

  const heroImageSrc = whyChooseUs?.[0]?.image
    ? imageUrl(whyBaseUrl, whyChooseUs[0].image)
    : PLACEHOLDER_IMAGE;

  return (
    <div className="w-full">
      <section className="livora-outer py-10 md:py-16">
        <Container className="space-y-6">
          <Breadcrumb items={[{ label: 'About Us' }]} />

          {/* Two-column Text & Image */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-center pt-2">
            <div className="md:col-span-6 space-y-4 text-left">
              <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
                About Livora
              </h1>
              <p className="text-[14px] text-body leading-[1.5]">
                Livora builds solid wood furniture for living rooms, dining spaces,
                and bedrooms. We work with seasoned sheesham and teak, finished in
                matte tones that fit everyday homes.
              </p>
              <p className="text-[14px] text-body leading-[1.5]">
                Free delivery across India. 7-day returns. Support 10am to 7pm.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-[2px] bg-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                >
                  Browse Products
                </Link>
              </div>
            </div>

            <div className="md:col-span-6">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-border bg-surface">
                <img
                  src={heroImageSrc}
                  alt="Livora solid wood furniture"
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {error && whyChooseUs.length === 0 && testimonials.length === 0 && (
        <section className="livora-outer pb-10">
          <Container>
            <ErrorState
              title="Some details could not be loaded"
              message={error}
              onRetry={handleRetry}
            />
          </Container>
        </section>
      )}

      <WhyChooseUsSection items={whyChooseUs} baseUrl={whyBaseUrl} />

      <TestimonialsSlider
        testimonials={testimonials}
        baseUrl={testimonialBaseUrl}
      />
    </div>
  );
}
