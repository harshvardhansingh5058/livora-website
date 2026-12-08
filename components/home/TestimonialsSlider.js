'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faQuoteLeft,
  faStar as faStarSolid,
} from '@fortawesome/free-solid-svg-icons';
import { faStar as faStarRegular } from '@fortawesome/free-regular-svg-icons';
import { imageUrl } from '@/lib/image';

function Avatar({ name = '', image = '', baseUrl = '' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = name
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
        onError={() => setImgFailed(true)}
        className="h-14 w-14 rounded-full object-cover border-2 border-brown/30"
      />
    );
  }

  return (
    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-navy text-cream font-serif text-lg font-bold border-2 border-brown/30">
      {initials}
    </div>
  );
}

export default function TestimonialsSlider({ testimonials = [], baseUrl = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (testimonials.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [testimonials.length, paused]);

  if (!testimonials || testimonials.length === 0) return null;

  const active = testimonials[activeIndex] || testimonials[0];
  const rating = Math.min(5, Math.max(0, Math.round(Number(active.rating) || 5)));

  return (
    <section
      aria-label="Customer testimonials"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="rounded-2xl border border-sage bg-white px-6 py-10 sm:px-12 sm:py-12 shadow-xs">
        <div className="text-center space-y-1 mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Client Stories
          </p>
          <h2 className="font-serif text-3xl font-bold text-navy">
            What Our Customers Say
          </h2>
        </div>

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-cream text-brown">
            <FontAwesomeIcon icon={faQuoteLeft} className="h-4 w-4" />
          </div>

          <blockquote className="font-serif text-lg sm:text-xl text-navy leading-relaxed italic min-h-[4.5rem]">
            &ldquo;{active.message}&rdquo;
          </blockquote>

          <div className="mt-5 flex items-center justify-center gap-1 text-brown" aria-label={`Rated ${rating} out of 5`}>
            {[1, 2, 3, 4, 5].map((star) => (
              <FontAwesomeIcon
                key={star}
                icon={star <= rating ? faStarSolid : faStarRegular}
                className="h-4 w-4"
              />
            ))}
          </div>

          <div className="mt-6 flex flex-col items-center gap-2">
            <Avatar
              key={active._id || activeIndex}
              name={active.name}
              image={active.image}
              baseUrl={baseUrl}
            />
            <div>
              <p className="font-serif text-base font-bold text-navy">
                {active.name}
              </p>
              {active.designation && (
                <p className="text-xs text-navy/65">{active.designation}</p>
              )}
            </div>
          </div>

          {testimonials.length > 1 && (
            <div className="mt-7 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={() =>
                  setActiveIndex(
                    (prev) => (prev - 1 + testimonials.length) % testimonials.length
                  )
                }
                aria-label="Previous testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sage bg-cream-soft text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faChevronLeft} className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-2">
                {testimonials.map((item, idx) => (
                  <button
                    key={item._id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View testimonial ${idx + 1}`}
                    aria-current={idx === activeIndex ? 'true' : undefined}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'w-6 bg-brown'
                        : 'w-2.5 bg-sage hover:bg-brown/50'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev + 1) % testimonials.length)
                }
                aria-label="Next testimonial"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-sage bg-cream-soft text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
