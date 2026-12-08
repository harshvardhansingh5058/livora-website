'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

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
      className="relative overflow-hidden bg-navy text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] flex items-center">
        {/* Slides */}
        {sliders.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={slide._id || idx}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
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
              <div className="absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/65 to-navy/25" />
            </div>
          );
        })}

        {/* Slide Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-12">
          <div className="max-w-xl space-y-4">
            <p className="inline-block rounded-full border border-cream/35 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-cream backdrop-blur-xs">
              Curated Living Spaces
            </p>
            <h1 className="font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">
              {currentSlide?.name || 'Handcrafted Furniture'}
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-md">
              Discover warm timber craftsmanship, tailored upholstery, and timeless
              designs built for everyday comfort.
            </p>
            <div className="pt-2">
              <Link
                href={slideHref}
                className="inline-flex items-center gap-2 rounded-lg bg-brown px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white shadow-sm hover:bg-cream hover:text-navy transition-colors"
              >
                <span>Shop Now</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Navigation Arrows */}
        {sliders.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 sm:left-5 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy/60 text-white backdrop-blur-xs hover:bg-brown hover:border-brown transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 sm:right-5 top-1/2 z-20 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy/60 text-white backdrop-blur-xs hover:bg-brown hover:border-brown transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronRight} className="h-4 w-4" />
            </button>

            {/* Indicator Dots */}
            <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 flex items-center gap-2">
              {sliders.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide._id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'w-7 bg-cream'
                        : 'w-2.5 bg-white/45 hover:bg-white/75'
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
