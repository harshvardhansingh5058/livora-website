'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import Container from '@/components/ui/Container';
import EditorialProductCard from '@/components/home/EditorialProductCard';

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
    <section className="livora-outer py-12 md:py-20">
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4 text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] text-muted">
              Most Requested
            </p>
            <h2 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.15]">
              Bestselling Products
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {products.length > 1 && (
              <div className="flex items-center border border-border bg-white">
                <button
                  type="button"
                  onClick={() => scrollByCard('prev')}
                  aria-label="Scroll bestselling products left"
                  className="flex h-9 w-9 items-center justify-center text-body hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByCard('next')}
                  aria-label="Scroll bestselling products right"
                  className="flex h-9 w-9 items-center justify-center border-l border-border text-body hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" />
                </button>
              </div>
            )}

            <Link
              href="/products?is_best_selling=true"
              className="text-[12px] font-bold uppercase tracking-[0.8px] text-navy hover:underline underline-offset-4 ml-1"
            >
              View All &rarr;
            </Link>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((product) => (
            <div
              key={product._id}
              className="w-[calc(50%-0.625rem)] sm:w-[calc(33.333%-0.833rem)] lg:w-[calc(25%-0.9375rem)] shrink-0 snap-start"
            >
              <EditorialProductCard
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
