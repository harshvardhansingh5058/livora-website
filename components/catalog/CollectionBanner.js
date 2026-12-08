'use client';

import { useState } from 'react';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function CollectionBanner({
  eyebrow = 'Category Collection',
  title,
  description = '',
  image = '',
  baseUrl = '',
  imageFit = 'cover',
}) {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(image) && !imgError;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-navy/15 bg-navy text-white shadow-sm">
      <div className="grid grid-cols-1 md:grid-cols-12 items-center">
        <div className="p-7 sm:p-10 md:col-span-7 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cream">
            {eyebrow}
          </p>
          <h1 className="font-serif text-3xl font-bold text-white sm:text-4xl">
            {title}
          </h1>
          {description && (
            <p className="max-w-xl text-sm sm:text-base text-white/85 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        <div className="h-48 sm:h-56 md:h-64 md:col-span-5 bg-cream-soft/10 overflow-hidden">
          <img
            src={hasImage ? imageUrl(baseUrl, image) : PLACEHOLDER_IMAGE}
            alt={title}
            onError={() => setImgError(true)}
            className={`h-full w-full ${
              imageFit === 'contain' ? 'object-contain bg-white p-6' : 'object-cover'
            }`}
          />
        </div>
      </div>
    </section>
  );
}
