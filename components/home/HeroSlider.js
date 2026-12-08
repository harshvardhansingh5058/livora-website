'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import Container from '@/components/ui/Container';

export default function HeroSlider({ sliders = [], baseUrl = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (sliders.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % sliders.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [sliders.length, paused]);

  if (!sliders || sliders.length === 0) return null;

  const currentSlide = sliders[activeIndex] || sliders[0];
  const slideHref = currentSlide?.link || '/products';

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + sliders.length) % sliders.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % sliders.length);
  };

  return (
    <section
      aria-label="Featured promotions"
      className="relative livora-outer overflow-hidden bg-surface border-b border-border"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[260px] sm:h-[360px] lg:h-[460px] w-full flex items-center">
        {sliders.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide._id || idx}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-500 ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            >
              <img
                src={imageUrl(baseUrl, slide.image)}
                alt={slide.name || 'Livora Furniture'}
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-white/55" />
            </div>
          );
        })}

        <Container className="relative z-10">
          <div className="max-w-lg rounded-[2px] bg-white/85 p-4 sm:p-6 md:p-8 text-left space-y-2.5 sm:space-y-3">
            <h1 className="font-serif text-[22px] sm:text-[30px] md:text-[36px] font-bold leading-[1.2] text-navy">
              {currentSlide?.name || 'Solid wood furniture for everyday living'}
            </h1>
            <p className="hidden sm:block text-[13px] text-body leading-[1.5]">
              Sofas, dining tables, beds, and storage made to order and ready to ship.
            </p>
            <div className="pt-1 sm:pt-2">
              <Link
                href={slideHref}
                className="inline-flex items-center justify-center rounded-[2px] border border-navy px-5 py-2.5 sm:px-[28px] sm:py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </Container>

        {sliders.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="hidden sm:flex absolute left-3 md:left-6 top-1/2 z-20 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white/90 text-navy hover:bg-navy hover:text-white hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-3 md:right-6 top-1/2 z-20 -translate-y-1/2 h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white/90 text-navy hover:bg-navy hover:text-white hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
            </button>

            <div className="absolute bottom-3 sm:bottom-4 left-1/2 z-20 -translate-x-1/2 flex items-center gap-2">
              {sliders.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide._id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2.5 w-2.5 rounded-full transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-navy'
                        : 'bg-white border border-navy/40 hover:bg-navy/50'
                    }`}
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
