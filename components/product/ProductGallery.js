'use client';

import { useEffect, useMemo, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faExpand,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

export default function ProductGallery({
  productName = 'Product',
  mainImage = '',
  images = [],
  baseUrl = '',
  hasDiscount = false,
  discountPercent = 0,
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

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActiveIndex((prev) => (prev + 1) % gallery.length);
      }
      if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, gallery.length]);

  const getSrc = (index) =>
    failedIndices[index] ? PLACEHOLDER_IMAGE : imageUrl(baseUrl, gallery[index]);

  const markFailed = (index) =>
    setFailedIndices((prev) => ({ ...prev, [index]: true }));

  return (
    <div className="space-y-3">
      {/* Main Image */}
      <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-sage bg-cream-soft">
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
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </button>

        {/* Badges */}
        <div className="pointer-events-none absolute left-4 top-4 flex flex-col items-start gap-1.5">
          {hasDiscount && discountPercent > 0 && (
            <span className="rounded-full bg-brown px-3 py-1 text-xs font-semibold text-white shadow-xs">
              {discountPercent}% OFF
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-navy/90 px-3 py-1 text-xs font-semibold text-white shadow-xs">
              Out of Stock
            </span>
          )}
        </div>

        {/* Zoom trigger */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Zoom image"
          title="Zoom image"
          className="absolute right-4 bottom-4 flex h-10 w-10 items-center justify-center rounded-full border border-sage bg-white/95 text-navy shadow-sm hover:border-brown hover:text-brown transition-colors cursor-pointer"
        >
          <FontAwesomeIcon icon={faExpand} className="h-4 w-4" />
        </button>
      </div>

      {/* Thumbnails */}
      {gallery.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
          {gallery.map((img, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-pressed={isActive}
                className={`aspect-[4/3] overflow-hidden rounded-xl border-2 bg-cream-soft transition-all cursor-pointer ${
                  isActive
                    ? 'border-brown shadow-xs'
                    : 'border-sage/70 opacity-75 hover:opacity-100 hover:border-navy/40'
                }`}
              >
                <img
                  src={getSrc(idx)}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  onError={() => markFailed(idx)}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} image viewer`}
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-navy/70 text-white hover:bg-brown hover:border-brown transition-colors cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
          </button>

          <div
            className="relative max-w-4xl w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={getSrc(activeIndex)}
              alt={`${productName} large preview`}
              onError={() => markFailed(activeIndex)}
              className="max-h-[82vh] w-auto max-w-full rounded-xl object-contain shadow-2xl bg-cream-soft"
            />

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-2 sm:-left-12 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-navy shadow-md hover:bg-brown hover:text-white transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev + 1) % gallery.length)}
                  aria-label="Next image"
                  className="absolute right-2 sm:-right-12 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-navy shadow-md hover:bg-brown hover:text-white transition-colors cursor-pointer"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
