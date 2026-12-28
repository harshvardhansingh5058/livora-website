'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faAward,
  faCouch,
  faHeadset,
  faRotateLeft,
  faShieldHalved,
  faStar as faStarSolid,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons';
import { faStar as faStarRegular } from '@fortawesome/free-regular-svg-icons';
import { fetchAboutData } from '@/lib/contentApi';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import Logo from '@/components/layout/Logo';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

const FALLBACK_ICONS = [
  faTruckFast,
  faRotateLeft,
  faHeadset,
  faShieldHalved,
  faAward,
  faCouch,
];

const CRAFT_PILLARS = [
  {
    num: '01',
    title: 'Seasoned Solid Timber',
    description:
      'Every frame begins with responsibly sourced sheesham and teak, kiln-dried to stay steady through Indian seasons.',
  },
  {
    num: '02',
    title: 'Thoughtful Joinery & Finish',
    description:
      'Clean proportions, balanced silhouettes, and low-sheen matte finishes designed to age gracefully in everyday homes.',
  },
  {
    num: '03',
    title: 'Doorstep Care & Support',
    description:
      'Protected packaging, delivery across India, 7-day returns, and real support from 10am to 7pm.',
  },
];

const SERVICE_HIGHLIGHTS = [
  {
    icon: faTruckFast,
    title: 'Free Delivery',
    subtitle: 'Across India on every order',
  },
  {
    icon: faRotateLeft,
    title: '7-Day Returns',
    subtitle: 'Easy, transparent return policy',
  },
  {
    icon: faHeadset,
    title: 'Dedicated Support',
    subtitle: 'Available 10am to 7pm daily',
  },
];

export function AboutPageSkeleton() {
  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-72 w-full rounded-[6px]" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-24 rounded-[6px]" />
          <Skeleton className="h-24 rounded-[6px]" />
          <Skeleton className="h-24 rounded-[6px]" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-[6px] lg:col-span-5" />
          <Skeleton className="h-72 rounded-[6px] lg:col-span-7" />
        </div>
      </Container>
    </section>
  );
}

function WhyCard({ item, baseUrl, index }) {
  const [imgFailed, setImgFailed] = useState(false);
  const hasImage = Boolean(item.image) && !imgFailed;
  const fallbackIcon = FALLBACK_ICONS[index % FALLBACK_ICONS.length];
  const numberLabel = String(index + 1).padStart(2, '0');

  return (
    <article className="group grid grid-cols-[36px_minmax(0,1fr)] sm:grid-cols-[48px_minmax(0,1fr)_136px] items-start sm:items-center gap-x-4 sm:gap-x-6 gap-y-4 py-6 md:py-7 text-left">
      <span className="font-serif text-[20px] sm:text-[22px] font-bold leading-none text-navy/30 tabular-nums pt-0.5 sm:pt-0 group-hover:text-navy transition-colors duration-200">
        {numberLabel}
      </span>

      <div className="min-w-0 space-y-1.5">
        <h3 className="font-serif text-[19px] md:text-[21px] font-bold text-navy leading-[1.25] transition-transform duration-200 group-hover:translate-x-1">
          {item.heading}
        </h3>

        {item.description && (
          <p className="max-w-lg text-[13px] md:text-[14px] text-body leading-[1.6]">
            {item.description}
          </p>
        )}
      </div>

      <div className="col-start-2 sm:col-start-3 w-28 sm:w-[136px] aspect-[4/3] shrink-0 overflow-hidden bg-surface border border-border">
        {hasImage ? (
          <img
            src={imageUrl(baseUrl, item.image)}
            alt={item.heading || 'Store feature'}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-surface text-navy/70">
            <FontAwesomeIcon icon={fallbackIcon} className="h-6 w-6" />
          </div>
        )}
      </div>
    </article>
  );
}

function TestimonialAvatar({ name = '', image = '', baseUrl = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials =
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'L';

  if (image && !imgFailed) {
    return (
      <img
        src={imageUrl(baseUrl, image)}
        alt={name || 'Customer'}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-11 w-11 shrink-0 rounded-full object-cover border border-border"
      />
    );
  }

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-white text-[13px] font-bold">
      {initials}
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
  const [activeTestimonial, setActiveTestimonial] = useState(0);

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

  const visibleTestimonials = testimonials.slice(0, 3);
  const hasManyTestimonials = testimonials.length > 3;
  const featuredTestimonial =
    testimonials[activeTestimonial] || testimonials[0];

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-10 md:space-y-14">
        <Breadcrumb items={[{ label: 'About Us' }]} />

        {/* Editorial Split Hero */}
        <div className="relative overflow-hidden rounded-[6px] border border-border bg-surface">
          <svg
            viewBox="0 0 360 180"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -left-8 -bottom-8 h-[180px] w-[320px] opacity-80"
          >
            <path
              d="M0 180V44C96 52 178 96 250 180H0Z"
              fill="#E8D8BC"
              fillOpacity="0.4"
            />
            <path
              d="M0 180V96C64 102 124 132 172 180H0Z"
              fill="#0A2947"
              fillOpacity="0.06"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-8 p-6 md:p-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-4 text-left">
              <p className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted">
                Our Story
              </p>
              <h1 className="font-serif text-[28px] sm:text-[34px] md:text-[38px] font-bold text-navy leading-[1.15]">
                Crafted for Living, Built to Last
              </h1>
              <p className="text-[14px] text-body leading-[1.65]">
                Livora builds solid wood furniture for living rooms, dining
                spaces, and bedrooms. We work with seasoned sheesham and teak,
                finished in calm matte tones designed for everyday homes.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/products"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                >
                  <span>Browse Products</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
                </Link>
                <Link
                  href="/contact-us"
                  className="inline-flex h-11 items-center justify-center rounded-[6px] border border-navy bg-white px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-[6px] border border-border bg-white">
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
        </div>

        {/* 3 Service Highlight Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {SERVICE_HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-[6px] border border-border bg-white p-5 text-left"
            >
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface border border-[#E8D8BC] text-navy">
                <FontAwesomeIcon icon={item.icon} className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-serif text-[16px] font-bold text-navy leading-snug">
                  {item.title}
                </p>
                <p className="text-[12px] text-muted">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Craftsmanship Philosophy Split */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 rounded-[6px] bg-navy p-7 md:p-8 text-left text-white">
            <div className="space-y-5">
              <Logo variant="light" size="sm" />
              <blockquote className="font-serif text-[22px] md:text-[24px] font-bold leading-[1.3] text-white">
                &ldquo;Good furniture should feel calm, honest, and enduring —
                every single day.&rdquo;
              </blockquote>
            </div>

            <div className="space-y-2.5 border-t border-white/15 pt-5 text-[13px] text-white/85">
              <p className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8D8BC] shrink-0" />
                <span>Seasoned sheesham and teak wood</span>
              </p>
              <p className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8D8BC] shrink-0" />
                <span>Hand-finished matte surface protection</span>
              </p>
              <p className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8D8BC] shrink-0" />
                <span>Made to complement everyday Indian homes</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-3">
            {CRAFT_PILLARS.map((pillar) => (
              <article
                key={pillar.num}
                className="flex items-start gap-4 rounded-[6px] border border-border bg-white p-5 text-left"
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E8D8BC] bg-surface text-[12px] font-bold text-navy">
                  {pillar.num}
                </span>
                <div className="space-y-1">
                  <h2 className="font-serif text-[17px] font-bold text-navy">
                    {pillar.title}
                  </h2>
                  <p className="text-[13px] text-body leading-[1.6]">
                    {pillar.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Error State if API failed */}
        {error && whyChooseUs.length === 0 && testimonials.length === 0 && (
          <ErrorState
            title="Some details could not be loaded"
            message={error}
            onRetry={handleRetry}
          />
        )}

        {/* Why Choose Us Editorial Ledger (from API) */}
        {whyChooseUs.length > 0 && (
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start text-left">
            <div className="lg:col-span-4 lg:sticky lg:top-[96px] border-t-2 border-navy pt-5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-muted">
                Why Livora
              </p>
              <h2 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.15]">
                Built Around Quality &amp; Care
              </h2>
              <p className="text-[14px] text-body leading-[1.6] max-w-sm">
                The standards behind every joint, finish, and delivery — kept
                straightforward from workshop to home.
              </p>
              <p className="pt-2 font-serif text-[13px] font-bold text-navy/60 tabular-nums">
                01 &mdash; {String(Math.min(whyChooseUs.length, 6)).padStart(2, '0')}
              </p>
            </div>

            <div className="lg:col-span-8 border-t border-b border-border divide-y divide-border">
              {whyChooseUs.slice(0, 6).map((item, idx) => (
                <WhyCard
                  key={item._id || idx}
                  item={item}
                  baseUrl={whyBaseUrl}
                  index={idx}
                />
              ))}
            </div>
          </section>
        )}

        {/* Customer Testimonials (from API) */}
        {testimonials.length > 0 && (
          <div className="space-y-6 text-left">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[1px] text-muted">
                  Testimonials
                </p>
                <h2 className="font-serif text-[22px] md:text-[26px] font-bold text-navy">
                  What Our Customers Say
                </h2>
              </div>
            </div>

            {hasManyTestimonials && featuredTestimonial ? (
              <div className="rounded-[6px] border border-border bg-surface p-6 md:p-8 space-y-6">
                <div className="max-w-3xl space-y-4">
                  <div
                    className="flex items-center gap-1 text-navy"
                    aria-label={`Rated ${Math.min(5, Math.max(0, Math.round(Number(featuredTestimonial.rating) || 5)))} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => {
                      const rating = Math.min(
                        5,
                        Math.max(0, Math.round(Number(featuredTestimonial.rating) || 5))
                      );
                      return (
                        <FontAwesomeIcon
                          key={star}
                          icon={star <= rating ? faStarSolid : faStarRegular}
                          className="h-3.5 w-3.5"
                        />
                      );
                    })}
                  </div>
                  <blockquote className="font-serif text-[18px] md:text-[21px] font-bold text-navy leading-[1.45]">
                    &ldquo;{featuredTestimonial.message}&rdquo;
                  </blockquote>
                  <div className="flex items-center gap-3 pt-1">
                    <TestimonialAvatar
                      key={featuredTestimonial._id || activeTestimonial}
                      name={featuredTestimonial.name}
                      image={featuredTestimonial.image}
                      baseUrl={testimonialBaseUrl}
                    />
                    <div>
                      <p className="font-serif text-[14px] font-bold text-navy">
                        {featuredTestimonial.name}
                      </p>
                      {featuredTestimonial.designation && (
                        <p className="text-[12px] text-muted">
                          {featuredTestimonial.designation}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t._id || idx}
                      type="button"
                      onClick={() => setActiveTestimonial(idx)}
                      aria-label={`View testimonial ${idx + 1}`}
                      className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                        idx === activeTestimonial
                          ? 'border-navy bg-navy text-white'
                          : 'border-border bg-white text-body hover:border-navy hover:text-navy'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {visibleTestimonials.map((item, idx) => {
                  const rating = Math.min(
                    5,
                    Math.max(0, Math.round(Number(item.rating) || 5))
                  );
                  return (
                    <article
                      key={item._id || idx}
                      className="flex flex-col justify-between gap-5 rounded-[6px] border border-border bg-white p-6 text-left"
                    >
                      <div className="space-y-3">
                        <div
                          className="flex items-center gap-1 text-navy"
                          aria-label={`Rated ${rating} out of 5`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FontAwesomeIcon
                              key={star}
                              icon={star <= rating ? faStarSolid : faStarRegular}
                              className="h-3.5 w-3.5"
                            />
                          ))}
                        </div>
                        <blockquote className="text-[13px] text-body leading-[1.65]">
                          &ldquo;{item.message}&rdquo;
                        </blockquote>
                      </div>

                      <div className="flex items-center gap-3 border-t border-border pt-4">
                        <TestimonialAvatar
                          name={item.name}
                          image={item.image}
                          baseUrl={testimonialBaseUrl}
                        />
                        <div className="min-w-0">
                          <p className="font-serif text-[14px] font-bold text-navy truncate">
                            {item.name}
                          </p>
                          {item.designation && (
                            <p className="text-[12px] text-muted truncate">
                              {item.designation}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bottom CTA Card */}
        <div className="rounded-[6px] border border-border bg-surface p-6 md:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 text-left">
          <div className="space-y-1">
            <h2 className="font-serif text-[20px] md:text-[22px] font-bold text-navy">
              Ready to furnish your space?
            </h2>
            <p className="text-[13px] text-body">
              Explore our curated collection or ask our team about finishes and
              dimensions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/products"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
            >
              <span>Shop Collection</span>
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
            <Link
              href="/frequently-questions"
              className="inline-flex h-11 items-center justify-center rounded-[6px] border border-navy bg-white px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
            >
              Read FAQ
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
