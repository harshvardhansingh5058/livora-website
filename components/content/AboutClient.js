'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { fetchAboutData } from '@/lib/contentApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import WhyChooseUsSection from '@/components/home/WhyChooseUsSection';
import TestimonialsSlider from '@/components/home/TestimonialsSlider';

export function AboutPageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-72 w-full rounded-2xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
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

  return (
    <div className="space-y-14 pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8 space-y-6">
        <Breadcrumb items={[{ label: 'About Us' }]} />

        {/* Hero Banner */}
        <section className="overflow-hidden rounded-2xl border border-navy/15 bg-navy text-white shadow-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-8 sm:p-12">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cream">
                Our Story
              </p>
              <h1 className="font-serif text-3xl font-bold text-white sm:text-5xl leading-tight">
                Crafted for Warm, Enduring Homes at Livora
              </h1>
              <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                At Livora, we design and curate solid-wood furniture, tailored
                sofas, and everyday accent pieces that balance heritage Indian
                joinery with clean modern proportions. Every piece is selected for
                natural grain, lasting comfort, and honest craftsmanship.
              </p>
              <div className="pt-2">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-lg bg-brown px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white hover:bg-cream hover:text-navy transition-colors"
                >
                  <span>Explore Catalogue</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <p className="font-serif text-3xl font-bold text-cream">100%</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-white/75">
                  Seasoned Timber
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-5">
                <p className="font-serif text-3xl font-bold text-cream">Artisan</p>
                <p className="mt-1 text-xs uppercase tracking-wider text-white/75">
                  Hand-Finished Craft
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-5 col-span-2">
                <p className="font-serif text-xl font-bold text-cream">
                  Designed for Living, Dining &amp; Quiet Corners
                </p>
                <p className="mt-1 text-xs text-white/75">
                  Timeless silhouettes built to age gracefully in your home.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {error && whyChooseUs.length === 0 && testimonials.length === 0 && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ErrorState
            title="Some details could not be loaded"
            message={error}
            onRetry={handleRetry}
          />
        </div>
      )}

      {/* Why Choose Us (skipped automatically when empty) */}
      <WhyChooseUsSection items={whyChooseUs} baseUrl={whyBaseUrl} />

      {/* Testimonials (skipped automatically when empty) */}
      <TestimonialsSlider
        testimonials={testimonials}
        baseUrl={testimonialBaseUrl}
      />

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-sage bg-white p-8 text-center shadow-xs md:flex-row md:text-left">
          <div className="space-y-1.5">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy">
              Ready to furnish your space?
            </h2>
            <p className="text-sm sm:text-base text-navy/75">
              Browse Livora&apos;s full collection of sofas, tables, storage, and
              accent chairs.
            </p>
          </div>
          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-navy px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors"
          >
            <span>Browse Products</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
