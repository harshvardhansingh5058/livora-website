'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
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
      className="group flex flex-col overflow-hidden rounded-xl border border-sage bg-white shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-brown hover:shadow-md"
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-cream-soft flex items-center justify-center">
        <img
          src={resolved}
          alt={name || 'Collection'}
          onError={() => setImgError(true)}
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            imageFit === 'contain' ? 'object-contain p-5' : 'object-cover'
          }`}
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 text-center">
        <div>
          <h2 className="font-serif text-lg font-bold text-navy group-hover:text-brown transition-colors">
            {name}
          </h2>
          {description && (
            <p className="mt-1 text-xs text-navy/70 line-clamp-2">
              {description}
            </p>
          )}
        </div>

        <span className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brown">
          <span>Explore</span>
          <FontAwesomeIcon
            icon={faArrowRight}
            className="h-3 w-3 transition-transform group-hover:translate-x-1"
          />
        </span>
      </div>
    </Link>
  );
}
