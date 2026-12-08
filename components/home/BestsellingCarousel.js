'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import Container from '@/components/ui/Container';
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
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <div className="flex items-center gap-4">
          <h2 className="font-serif text-[20px] font-bold text-navy shrink-0">
            Bestselling Products
          </h2>

          <div className="h-px flex-1 bg-border" />

          <div className="flex items-center gap-2 shrink-0">
            {products.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollByCard('prev')}
                  aria-label="Scroll bestselling products left"
                  className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-border bg-white text-body hover:border-navy hover:text-navy transition-colors duration-150 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard('next')}
                  aria-label="Scroll bestselling products right"
                  className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-border bg-white text-body hover:border-navy hover:text-navy transition-colors duration-150 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" />
                </button>
              </div>
            )}

            <Link
              href="/products?is_best_selling=true"
              className="text-[13px] font-medium text-navy hover:underline ml-1"
            >
              View all
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)] shrink-0 snap-start"
            >
              <ProductCard
                product={product}
                baseUrl={productBaseUrl}
                onQuickView={onQuickView}
              />
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
