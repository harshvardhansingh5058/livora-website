'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHeart as faHeartSolid,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';
import { useFocusTrap } from '@/lib/useFocusTrap';

export default function QuickViewModal({ product, baseUrl = '', isOpen, onClose }) {
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const dialogRef = useRef(null);
  useFocusTrap(Boolean(isOpen && product), dialogRef, onClose);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [];
    if (product.image) list.push(product.image);
    if (Array.isArray(product.images)) {
      for (const img of product.images) {
        if (img && !list.includes(img)) list.push(img);
      }
    }
    return list.length > 0 ? list : [''];
  }, [product]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
    setImgError(false);
  }, [product?._id]);

  if (!isOpen || !product) return null;

  const { displayPrice, originalPrice } = getProductPricing(product);
  const isOutOfStock =
    product.in_stock === false ||
    (typeof product.stock === 'number' && product.stock <= 0);

  const wishlisted = isInWishlist(product._id);
  const isToggling = togglingIds.includes(String(product._id));

  const categoryName =
    product.sub_sub_category_id?.name ||
    product.sub_category_id?.name ||
    product.parent_category_id?.name ||
    'Furniture';

  const activeImageSrc = imgError
    ? PLACEHOLDER_IMAGE
    : imageUrl(baseUrl, gallery[activeIndex]);

  const colours =
    Array.isArray(product.colour_ids) && product.colour_ids.length > 0
      ? product.colour_ids
      : product.colour_id && typeof product.colour_id === 'object'
        ? [product.colour_id]
        : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[2px] border border-border bg-white shadow-[0_4px_16px_rgba(0,0,0,0.08)] focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="bg-surface p-5 flex flex-col gap-3 border-b md:border-b-0 md:border-r border-border">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-border bg-white">
              <img
                src={activeImageSrc}
                alt={product.name || 'Product'}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      setActiveIndex(idx);
                    }}
                    className={`h-14 w-16 shrink-0 overflow-hidden rounded-[2px] border transition-opacity duration-150 cursor-pointer ${
                      idx === activeIndex
                        ? 'border-navy opacity-100'
                        : 'border-border opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imageUrl(baseUrl, img)}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 flex flex-col justify-between gap-4 text-left">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
                <span>{categoryName}</span>
                {product.brand_id?.name && (
                  <>
                    <span>/</span>
                    <span>{product.brand_id.name}</span>
                  </>
                )}
              </div>

              <h2
                id="quick-view-title"
                className="font-serif text-[20px] font-bold text-navy leading-[1.2] pr-8"
              >
                {product.name}
              </h2>

              <div className="flex flex-wrap items-baseline gap-2.5">
                {originalPrice !== null && (
                  <span className="text-[14px] text-muted line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}
                <span className="text-[20px] font-bold text-navy">
                  {formatPrice(displayPrice)}
                </span>
              </div>

              <div className="flex items-center gap-3 text-[13px]">
                <span className="font-medium text-navy">
                  {isOutOfStock ? 'Out of stock' : 'In stock'}
                </span>
                {product.sku && (
                  <span className="text-muted">SKU: {product.sku}</span>
                )}
              </div>

              {(product.short_description || product.description) && (
                <p className="text-[14px] text-body leading-[1.5] line-clamp-4">
                  {product.short_description || product.description}
                </p>
              )}

              <div className="space-y-1.5 pt-2 text-[13px] text-body border-t border-border">
                {product.material_id?.title && (
                  <p>
                    <span className="font-medium text-navy">Material:</span>{' '}
                    {product.material_id.title}
                  </p>
                )}
                {product.dimension && (
                  <p>
                    <span className="font-medium text-navy">Dimensions:</span>{' '}
                    {product.dimension}
                  </p>
                )}
                {product.estimated_delivery_days && (
                  <p>
                    <span className="font-medium text-navy">Delivery:</span>{' '}
                    {product.estimated_delivery_days}
                  </p>
                )}
                {colours.length > 0 && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="font-medium text-navy">Colours:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {colours.map((col, idx) => (
                        <span
                          key={col._id || idx}
                          title={col.name}
                          className="inline-flex items-center gap-1.5 rounded-[2px] border border-border px-2 py-0.5 text-[12px] bg-white text-navy"
                        >
                          {col.code && (
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-border"
                              style={{ backgroundColor: col.code }}
                            />
                          )}
                          {col.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                  <p>
                    <span className="font-medium text-navy">Sizes:</span>{' '}
                    {product.sizes.join(', ')}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-border">
              <button
                type="button"
                disabled={isToggling}
                onClick={() => toggleWishlist(product)}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-[2px] border px-4 text-[12px] font-medium uppercase tracking-[0.5px] transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
                  wishlisted
                    ? 'border-navy bg-navy text-white'
                    : 'border-navy bg-white text-navy hover:bg-navy hover:text-white'
                }`}
              >
                <FontAwesomeIcon
                  icon={wishlisted ? faHeartSolid : faHeartRegular}
                  className="h-3.5 w-3.5"
                />
                <span>{wishlisted ? 'Wishlisted' : 'Wishlist'}</span>
              </button>

              {product.slug && (
                <Link
                  href={`/product-details/${product.slug}`}
                  onClick={onClose}
                  className="flex-1 inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                >
                  View Details
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
