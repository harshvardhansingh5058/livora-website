'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEye,
  faHeart as faHeartSolid,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';
import QuickViewModal from '@/components/product/QuickViewModal';

export default function ProductCard({ product, baseUrl = '', onQuickView }) {
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const [imgError, setImgError] = useState(false);
  const [localQuickViewOpen, setLocalQuickViewOpen] = useState(false);

  if (!product) return null;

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

  const productHref = product.slug
    ? `/product-details/${product.slug}`
    : '/products';
  const resolvedImage = imgError
    ? PLACEHOLDER_IMAGE
    : imageUrl(baseUrl, product.image);

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    } else {
      setLocalQuickViewOpen(true);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <>
      <article className="group relative flex flex-col overflow-hidden rounded-xl border border-sage bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brown/60 hover:shadow-md">
        {/* Image Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-soft">
          <Link href={productHref} className="block h-full w-full">
            <img
              src={resolvedImage}
              alt={product.name || 'Furniture product'}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          {/* Badges */}
          <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {hasDiscount && discountPercent > 0 && (
              <span className="rounded-full bg-brown px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-xs">
                {discountPercent}% OFF
              </span>
            )}
            {isOutOfStock && (
              <span className="rounded-full bg-navy/90 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-white shadow-xs">
                Out of Stock
              </span>
            )}
          </div>

          {/* Action Buttons: Wishlist & Quick View */}
          <div className="absolute right-3 top-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleWishlist}
              disabled={isToggling}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition-all cursor-pointer disabled:opacity-60 ${
                wishlisted
                  ? 'border-brown bg-brown text-white'
                  : 'border-sage bg-white/95 text-navy hover:border-brown hover:text-brown'
              }`}
            >
              <FontAwesomeIcon
                icon={wishlisted ? faHeartSolid : faHeartRegular}
                className="h-4 w-4"
              />
            </button>

            <button
              type="button"
              onClick={handleQuickView}
              aria-label={`Quick view ${product.name}`}
              title="Quick View"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-sage bg-white/95 text-navy shadow-xs transition-all hover:border-brown hover:text-brown cursor-pointer md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0"
            >
              <FontAwesomeIcon icon={faEye} className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col items-center justify-between p-4 text-center">
          <div className="space-y-1.5 w-full">
            <p className="text-xs font-medium uppercase tracking-wider text-navy/60 truncate">
              {categoryName}
            </p>
            <h3 className="font-serif text-base font-semibold text-navy leading-snug line-clamp-2">
              <Link
                href={productHref}
                className="hover:text-brown transition-colors"
              >
                {product.name}
              </Link>
            </h3>
          </div>

          <div className="mt-3 pt-2.5 w-full border-t border-sage/50 flex flex-wrap items-baseline justify-center gap-2">
            <span className="text-base font-bold text-brown">
              {formatPrice(displayPrice)}
            </span>
            {originalPrice !== null && (
              <span className="text-xs text-navy/50 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>
        </div>
      </article>

      {!onQuickView && (
        <QuickViewModal
          product={product}
          baseUrl={baseUrl}
          isOpen={localQuickViewOpen}
          onClose={() => setLocalQuickViewOpen(false)}
        />
      )}
    </>
  );
}
