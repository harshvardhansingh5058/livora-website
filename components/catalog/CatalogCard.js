'use client';

import { useState } from 'react';
import Link from 'next/link';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function CatalogCard({
  href,
  name,
  image,
  baseUrl = '',
  description = '',
  imageFit = 'cover',
}) {
  const [imgError, setImgError] = useState(false);
  const resolved = imgError ? PLACEHOLDER_IMAGE : imageUrl(baseUrl, image);

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-[2px] border border-border bg-white"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-surface flex items-center justify-center">
        <img
          src={resolved}
          alt={name || 'Collection'}
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full transition-opacity duration-150 group-hover:opacity-90 ${
            imageFit === 'contain' ? 'object-contain p-5 bg-white' : 'object-cover'
          }`}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 text-left border-t border-border">
        <div>
          <h2 className="font-serif text-[16px] font-bold text-navy group-hover:underline">
            {name}
          </h2>
          {description && (
            <p className="mt-1 text-[13px] text-body line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <span className="mt-3 text-[13px] font-medium text-navy">
          View all
        </span>
      </div>
    </Link>
  );
}
