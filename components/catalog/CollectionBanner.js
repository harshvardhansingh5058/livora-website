'use client';

import { useState } from 'react';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function CollectionBanner({
  eyebrow = 'Category',
  title,
  description = '',
  image = '',
  baseUrl = '',
  totalCount = null,
}) {
  const [imgError, setImgError] = useState(false);
  const hasImage = Boolean(image) && !imgError;
  const countLabel =
    typeof totalCount === 'number' && totalCount >= 0
      ? `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`
      : '';

  if (!hasImage) {
    return (
      <section className="flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between border-t-2 border-navy border-b border-border py-5 md:py-6 text-left">
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted">
            {eyebrow}
          </p>
          <h1 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.15]">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-[13px] md:text-[14px] text-body leading-[1.55]">
              {description}
            </p>
          )}
        </div>
        {countLabel && (
          <p className="shrink-0 text-[12px] font-medium uppercase tracking-[0.8px] text-muted tabular-nums">
            {countLabel}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden border border-border bg-surface text-left">
      <div className="relative h-[190px] sm:h-[230px] md:h-[260px] w-full flex items-end">
        <img
          src={imageUrl(baseUrl, image) || PLACEHOLDER_IMAGE}
          alt={title}
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="relative z-10 p-3 sm:p-4">
          <div className="inline-flex flex-col gap-0.5 border-l-[3px] border-navy bg-white px-4 py-2.5 sm:px-5 sm:py-3 shadow-[0_2px_12px_rgba(10,41,71,0.12)] max-w-[90vw] sm:max-w-sm">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1px] text-muted">
              <span>{eyebrow}</span>
              {countLabel && (
                <>
                  <span className="text-border" aria-hidden="true">
                    /
                  </span>
                  <span className="text-navy/75 tabular-nums">{countLabel}</span>
                </>
              )}
            </div>

            <h1 className="font-serif text-[20px] sm:text-[24px] font-bold text-navy leading-[1.15]">
              {title}
            </h1>

            {description && (
              <p className="text-[12px] text-body leading-[1.4] line-clamp-1">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
