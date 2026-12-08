'use client';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

const ProductLightbox = dynamic(
  () => import('@/components/product/ProductLightbox'),
  { ssr: false }
);

export default function ProductGallery({
  productName = 'Product',
  mainImage = '',
  images = [],
  baseUrl = '',
  isOutOfStock = false,
}) {
  const gallery = useMemo(() => {
    const list = [];
    if (mainImage) list.push(mainImage);
    if (Array.isArray(images)) {
      for (const img of images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    return list.length > 0 ? list : [''];
  }, [mainImage, images]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIndices, setFailedIndices] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setFailedIndices({});
  }, [mainImage]);

  const getSrc = (index) =>
    failedIndices[index] ? PLACEHOLDER_IMAGE : imageUrl(baseUrl, gallery[index]);

  const markFailed = (index) =>
    setFailedIndices((prev) => ({ ...prev, [index]: true }));

  return (
    <div className="space-y-4">
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-border bg-white">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open image lightbox"
          className="block h-full w-full cursor-zoom-in focus:outline-none"
        >
          <img
            src={getSrc(activeIndex)}
            alt={productName}
            onError={() => markFailed(activeIndex)}
            className="h-full w-full object-cover transition-opacity duration-150 group-hover:opacity-95"
          />
        </button>

        {isOutOfStock && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-[2px] bg-navy px-2.5 py-1 text-[12px] font-medium text-white">
            Out of Stock
          </span>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {gallery.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={isActive}
                className={`w-20 sm:w-24 aspect-[4/3] overflow-hidden rounded-[2px] border bg-white transition-opacity duration-150 cursor-pointer ${
                  isActive
                    ? 'border-navy opacity-100'
                    : 'border-border opacity-75 hover:opacity-100 hover:border-navy'
                }`}
              >
                <img
                  src={getSrc(idx)}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  loading="lazy"
                  onError={() => markFailed(idx)}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {lightboxOpen && (
        <ProductLightbox
          isOpen={lightboxOpen}
          productName={productName}
          src={getSrc(activeIndex)}
          hasMultiple={gallery.length > 1}
          onPrev={() =>
            setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
          }
          onNext={() => setActiveIndex((prev) => (prev + 1) % gallery.length)}
          onClose={() => setLightboxOpen(false)}
          onImageError={() => markFailed(activeIndex)}
        />
      )}
    </div>
  );
}
