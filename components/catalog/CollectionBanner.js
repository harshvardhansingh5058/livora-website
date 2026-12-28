'use client';

import { useState } from 'react';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function CollectionBanner({
  eyebrow = 'Category',
  title,
  description = '',
  image = '',
  baseUrl = '',
}) {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(image) && !imgError;

  if (!hasImage) {
    return (
      <section className="border-b border-border pb-5 text-left space-y-2">
        <p className="text-[13px] font-medium text-muted">{eyebrow}</p>
        <h1 className="font-serif text-[24px] md:text-[30px] font-bold text-navy leading-[1.2]">
          {title}
        </h1>
        {description && (
          <p className="max-w-2xl text-[14px] text-body leading-[1.5]">
            {description}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-[2px] border border-border bg-surface">
      <div className="relative min-h-[180px] sm:min-h-[220px] flex items-center">
        <img
          src={imageUrl(baseUrl, image) || PLACEHOLDER_IMAGE}
          alt={title}
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="relative z-10 p-6 md:p-8 max-w-2xl space-y-2 text-left">
          <p className="text-[13px] font-medium text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">{eyebrow}</p>
          <h1 className="font-serif text-[24px] md:text-[30px] font-bold text-white leading-[1.2] drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
            {title}
          </h1>
          {description && (
            <p className="text-[14px] text-white/95 leading-[1.5] drop-shadow-[0_1px_3px_rgba(0,0,0,0.6)]">
              {description}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
