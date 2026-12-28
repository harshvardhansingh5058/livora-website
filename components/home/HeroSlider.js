'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function HeroSlider({ sliders = [], baseUrl = '' }) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (sliders.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % sliders.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [sliders.length, paused]);

  if (!sliders || sliders.length === 0) return null;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + sliders.length) % sliders.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % sliders.length);
  };

  const indexLabel = String(activeIndex + 1).padStart(2, '0');
  const totalLabel = String(sliders.length).padStart(2, '0');

  return (
    <section
      aria-label="Featured promotions"
      className="relative livora-outer overflow-hidden bg-surface border-b border-border"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="relative h-[260px] sm:h-[380px] lg:h-[490px] w-full"
      >
        {sliders.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const itemHref = slide?.link || '/products';
          return (
            <div
              key={slide._id || idx}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
              }`}
            >
              <Link
                href={itemHref}
                tabIndex={isActive ? undefined : -1}
                aria-label={slide.name || 'View promotion'}
                className="block h-full w-full"
              >
                <img
                  src={imageUrl(baseUrl, slide.image)}
                  alt={slide.name || 'Livora Furniture'}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
              </Link>
            </div>
          );
        })}

        {sliders.length > 1 && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-20 flex items-center bg-white border border-border shadow-[0_2px_12px_rgba(10,41,71,0.1)]"
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
            </button>
            <span className="px-3 text-[11px] font-bold tracking-[1px] text-navy tabular-nums border-x border-border">
              {indexLabel} / {totalLabel}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" />
            </button>
          </motion.div>
        )}

        {sliders.length > 1 && (
          <div className="absolute bottom-0 left-0 right-0 z-20 flex h-[3px]">
            {sliders.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide._id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex-1 transition-colors duration-300 cursor-pointer ${
                    isActive ? 'bg-navy' : 'bg-white/60 hover:bg-navy/40'
                  }`}
                />
              );
            })}
          </div>
        )}
      </motion.div>
    </section>
  );
}
