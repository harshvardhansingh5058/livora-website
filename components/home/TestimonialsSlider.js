'use client';

import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar as faStarSolid } from '@fortawesome/free-solid-svg-icons';
import { faStar as faStarRegular } from '@fortawesome/free-regular-svg-icons';
import { imageUrl } from '@/lib/image';
import Container from '@/components/ui/Container';

function Avatar({ name = '', image = '', baseUrl = '' }) {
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
        className="mx-auto h-16 w-16 rounded-full object-cover border border-border"
      />
    );
  }

  return (
    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy text-white text-[16px] font-bold">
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
      className="livora-outer py-10 md:py-16 text-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Container>
        <div className="mx-auto max-w-[700px] space-y-5">
          <h2 className="font-serif text-[20px] font-bold text-navy">
            What Our Customers Say
          </h2>

          <blockquote className="text-[14px] text-body leading-[1.6]">
            {active.message}
          </blockquote>

          <div className="pt-2 space-y-2.5">
            <Avatar
              key={active._id || activeIndex}
              name={active.name}
              image={active.image}
              baseUrl={baseUrl}
            />

            <div>
              <p className="font-serif text-[13px] font-bold uppercase tracking-[0.5px] text-navy">
                {active.name}
              </p>
              {active.designation && (
                <p className="mt-0.5 text-[12px] text-muted">{active.designation}</p>
              )}
            </div>

            <div
              className="flex items-center justify-center gap-1 text-navy"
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
          </div>

          {testimonials.length > 1 && (
            <div className="flex items-center justify-center gap-2 pt-2">
              {testimonials.map((t, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={t._id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`View testimonial ${idx + 1}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`h-2.5 w-2.5 rounded-full transition-colors duration-150 cursor-pointer ${
                      isActive ? 'bg-navy' : 'bg-border hover:bg-muted'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
