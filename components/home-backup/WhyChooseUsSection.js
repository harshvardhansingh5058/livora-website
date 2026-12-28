'use client';

import { useState } from 'react';
import { imageUrl } from '@/lib/image';
import Container from '@/components/ui/Container';

function WhyThumb({ image, heading, baseUrl }) {
  const [failed, setFailed] = useState(false);
  if (!image || failed) return null;

  return (
    <div className="h-14 w-16 shrink-0 overflow-hidden border border-border bg-surface">
      <img
        src={imageUrl(baseUrl, image)}
        alt={heading || 'Feature'}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export default function WhyChooseUsSection({ items = [], baseUrl = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <section
      aria-label="Why choose Livora"
      className="livora-outer border-y border-border bg-white py-12 md:py-20"
    >
      <Container>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-stretch">
          {/* Left Navy Craft Statement */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 bg-navy p-8 md:p-10 text-left text-[#F5ECDC]">
            <div className="space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#9CAF88]">
                Why Livora
              </p>
              <h2 className="font-serif text-[26px] md:text-[32px] font-bold leading-[1.18] text-[#F5ECDC]">
                Craft &amp; Care
              </h2>
              <p className="text-[14px] leading-[1.65] text-[#E8D8BC]/90">
                Built around honest materials, direct delivery, and support you
                can reach.
              </p>
            </div>

            <div className="border-t border-[#8C6239]/50 pt-4 text-[12px] uppercase tracking-[1px] text-[#E8D8BC]">
              {String(Math.min(items.length, 6)).padStart(2, '0')} Highlights
            </div>
          </div>

          {/* Right Numbered API Items */}
          <div className="lg:col-span-7 divide-y divide-border border-y border-border flex flex-col justify-center">
            {items.slice(0, 6).map((item, idx) => (
              <div
                key={item._id || idx}
                className="flex items-center justify-between gap-4 py-5 text-left"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-serif text-[18px] font-bold text-[#8C6239] tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-serif text-[18px] font-bold text-navy leading-[1.25]">
                      {item.heading}
                    </h3>
                    {item.description && (
                      <p className="text-[13px] md:text-[14px] text-body leading-[1.6]">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <WhyThumb
                  image={item.image}
                  heading={item.heading}
                  baseUrl={baseUrl}
                />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
