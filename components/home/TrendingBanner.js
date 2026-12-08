'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function TrendingBanner({ product = null, productBaseUrl = '' }) {
  const hasImage = Boolean(product?.image);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border border-navy/15 bg-navy text-white shadow-md">
        {hasImage && (
          <img
            src={imageUrl(productBaseUrl, product.image)}
            alt={product.name || 'New Trending Collection'}
            onError={(e) => {
              e.currentTarget.src = PLACEHOLDER_IMAGE;
            }}
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/70" />

        <div className="relative z-10 flex flex-col items-center justify-between gap-8 px-6 py-14 text-center sm:px-12 md:flex-row md:text-left">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cream">
              Seasonal Spotlight
            </p>
            <h2 className="font-serif text-3xl font-bold text-white sm:text-4xl">
              New Trending Collection
            </h2>
            <p className="text-base sm:text-lg text-cream/90 font-serif italic">
              We Believe That Good Design is Always in Season
            </p>
          </div>

          <Link
            href="/products?is_new_arrivals=true"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-lg border border-cream bg-brown px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-cream hover:text-navy transition-colors"
          >
            <span>Shop Now</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
