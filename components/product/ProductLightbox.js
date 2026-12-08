'use client';

import { useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useFocusTrap } from '@/lib/useFocusTrap';

export default function ProductLightbox({
  isOpen,
  productName,
  src,
  hasMultiple,
  onPrev,
  onNext,
  onClose,
  onImageError,
}) {
  const dialogRef = useRef(null);
  useFocusTrap(isOpen, dialogRef, onClose);

  useEffect(() => {
    if (!isOpen || !hasMultiple) return undefined;
    const handleArrows = (e) => {
      if (e.key === 'ArrowRight') onNext?.();
      if (e.key === 'ArrowLeft') onPrev?.();
    };
    document.addEventListener('keydown', handleArrows);
    return () => document.removeEventListener('keydown', handleArrows);
  }, [isOpen, hasMultiple, onNext, onPrev]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${productName} image viewer`}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative max-w-4xl w-full flex items-center justify-center focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="fixed right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-[2px] border border-border bg-navy text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>

        <img
          src={src}
          alt={`${productName} large preview`}
          onError={onImageError}
          className="max-h-[82vh] w-auto max-w-full rounded-[2px] border border-border object-contain bg-white"
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={onPrev}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronRight} className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
