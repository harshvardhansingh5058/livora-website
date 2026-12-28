'use client';

import { useEffect, useState } from 'react';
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
        className="h-12 w-12 shrink-0 rounded-full object-cover border border-border"
      />
    );
  }

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-[#F5ECDC] text-[14px] font-bold">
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
    }, 6500);
    return () => clearInterval(timer);
  }, [testimonials.length, paused]);

  if (!testimonials || testimonials.length === 0) return null;

  const active = testimonials[activeIndex] || testimonials[0];

  return (
    <section
      aria-label="Customer notes"
      className="livora-outer py-14 md:py-20 bg-surface border-b border-border"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <Container>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start text-left">
          <div className="md:col-span-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Customer Notes
            </p>
            <h2 className="font-serif text-[24px] md:text-[28px] font-bold text-navy leading-[1.2]">
              In Their Homes
            </h2>
          </div>

          <div className="md:col-span-8 space-y-6">
            <blockquote className="font-serif text-[20px] sm:text-[24px] font-bold text-navy leading-[1.4]">
              &ldquo;{active.message}&rdquo;
            </blockquote>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
              <div className="flex items-center gap-3.5">
                <Avatar
                  key={active._id || activeIndex}
                  name={active.name}
                  image={active.image}
                  baseUrl={baseUrl}
                />
                <div>
                  <p className="font-serif text-[14px] font-bold text-navy">
                    {active.name}
                  </p>
                  {active.designation && (
                    <p className="text-[12px] text-muted">{active.designation}</p>
                  )}
                </div>
              </div>

              {testimonials.length > 1 && (
                <div className="flex items-center gap-2">
                  {testimonials.map((t, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={t._id || idx}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View note ${idx + 1}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`h-2 transition-all duration-200 cursor-pointer ${
                          isActive
                            ? 'w-7 bg-navy'
                            : 'w-2 bg-border hover:bg-muted'
                        }`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
