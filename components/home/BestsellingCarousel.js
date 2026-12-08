'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import ProductCard from '@/components/product/ProductCard';

export default function BestsellingCarousel({
  products = [],
  productBaseUrl = '',
  onQuickView,
}) {
  const trackRef = useRef(null);

  if (!products || products.length === 0) return null;

  const scrollByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.75, 280);
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-sage pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Customer Favourites
          </p>
          <h2 className="mt-1 font-serif text-3xl font-bold text-navy">
            Bestselling Products
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {products.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard('prev')}
                aria-label="Scroll bestselling products left"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sage bg-white text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faChevronLeft} className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard('next')}
                aria-label="Scroll bestselling products right"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sage bg-white text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <Link
            href="/products?is_best_selling=true"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brown hover:text-navy transition-colors"
          >
            <span>View All</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex gap-6 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product._id}
            className="w-[82%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] shrink-0 snap-start"
          >
            <ProductCard
              product={product}
              baseUrl={productBaseUrl}
              onQuickView={onQuickView}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
