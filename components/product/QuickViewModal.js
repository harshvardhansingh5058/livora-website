'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHeart as faHeartSolid,
  faXmark,
  faArrowRight,
  faCheck,
  faBan,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';

export default function QuickViewModal({ product, baseUrl = '', isOpen, onClose }) {
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();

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

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen || !product) return null;

  const { displayPrice, originalPrice, discountPercent, hasDiscount } =
    getProductPricing(product);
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

  const colours = Array.isArray(product.colour_ids) && product.colour_ids.length > 0
    ? product.colour_ids
    : product.colour_id && typeof product.colour_id === 'object'
      ? [product.colour_id]
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-sage bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-sage bg-white text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
        >
          <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Product Image Gallery */}
          <div className="bg-cream-soft p-5 flex flex-col gap-3 border-b md:border-b-0 md:border-r border-sage/70">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-sage/70 bg-white">
              <img
                src={activeImageSrc}
                alt={product.name || 'Product'}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
              {hasDiscount && discountPercent > 0 && (
                <span className="absolute left-3 top-3 rounded-full bg-brown px-2.5 py-1 text-xs font-semibold text-white">
                  {discountPercent}% OFF
                </span>
              )}
              {isOutOfStock && (
                <span className="absolute right-3 top-3 rounded-full bg-navy px-2.5 py-1 text-xs font-semibold text-white">
                  Out of Stock
                </span>
              )}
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
                    className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'border-brown'
                        : 'border-sage/70 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imageUrl(baseUrl, img)}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Product Info */}
          <div className="p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wider text-brown font-semibold">
                <span>{categoryName}</span>
                {product.brand_id?.name && (
                  <>
                    <span className="text-sage">•</span>
                    <span className="text-navy/70">{product.brand_id.name}</span>
                  </>
                )}
              </div>

              <h2 id="quick-view-title" className="text-2xl font-semibold text-navy leading-snug pr-8">
                {product.name}
              </h2>

              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-bold text-brown">
                  {formatPrice(displayPrice)}
                </span>
                {originalPrice !== null && (
                  <span className="text-base text-navy/50 line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs font-medium">
                {isOutOfStock ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-red-700 border border-red-200">
                    <FontAwesomeIcon icon={faBan} className="h-3 w-3" />
                    Out of Stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800 border border-emerald-200">
                    <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />
                    In Stock
                  </span>
                )}
                {product.sku && (
                  <span className="text-navy/60">SKU: {product.sku}</span>
                )}
              </div>

              {(product.short_description || product.description) && (
                <p className="text-sm text-navy/80 leading-relaxed line-clamp-4">
                  {product.short_description || product.description}
                </p>
              )}

              {/* Metadata specs */}
              <div className="space-y-1.5 pt-1 text-xs text-navy/75 border-t border-sage/60">
                {product.material_id?.title && (
                  <p>
                    <span className="font-semibold text-navy">Material:</span>{' '}
                    {product.material_id.title}
                  </p>
                )}
                {product.dimension && (
                  <p>
                    <span className="font-semibold text-navy">Dimensions:</span>{' '}
                    {product.dimension}
                  </p>
                )}
                {product.estimated_delivery_days && (
                  <p>
                    <span className="font-semibold text-navy">Estimated Delivery:</span>{' '}
                    {product.estimated_delivery_days}
                  </p>
                )}
                {colours.length > 0 && (
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="font-semibold text-navy">Colours:</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {colours.map((col, idx) => (
                        <span
                          key={col._id || idx}
                          title={col.name}
                          className="inline-flex items-center gap-1 rounded-full border border-sage px-2 py-0.5 text-[11px] bg-cream-soft"
                        >
                          {col.code && (
                            <span
                              className="h-2.5 w-2.5 rounded-full border border-navy/20"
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
                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="font-semibold text-navy">Sizes:</span>
                    <span>{product.sizes.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-sage/70">
              <button
                type="button"
                disabled={isToggling}
                onClick={() => toggleWishlist(product)}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 ${
                  wishlisted
                    ? 'border-brown bg-brown/10 text-brown'
                    : 'border-sage bg-white text-navy hover:border-brown hover:text-brown'
                }`}
              >
                <FontAwesomeIcon
                  icon={wishlisted ? faHeartSolid : faHeartRegular}
                  className="h-4 w-4"
                />
                <span>{wishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
              </button>

              {product.slug && (
                <Link
                  href={`/product-details/${product.slug}`}
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brown transition-colors"
                >
                  <span>View Details</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
