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

export default function ProductListCard({ product, baseUrl = '', onQuickView }) {
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const [imgError, setImgError] = useState(false);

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

  return (
    <article className="group flex flex-col sm:flex-row overflow-hidden rounded-xl border border-sage bg-white transition-all hover:border-brown/60 hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[4/3] sm:aspect-auto sm:w-64 shrink-0 overflow-hidden bg-cream-soft">
        <Link href={productHref} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={product.name || 'Furniture product'}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {hasDiscount && discountPercent > 0 && (
            <span className="rounded-full bg-brown px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {discountPercent}% OFF
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-navy/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Out of Stock
            </span>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-navy/60">
            <span>{categoryName}</span>
            {product.brand_id?.name && (
              <>
                <span className="text-sage">•</span>
                <span className="text-brown">{product.brand_id.name}</span>
              </>
            )}
          </div>

          <h3 className="font-serif text-xl font-semibold text-navy leading-snug">
            <Link href={productHref} className="hover:text-brown transition-colors">
              {product.name}
            </Link>
          </h3>

          {(product.short_description || product.description) && (
            <p className="text-sm text-navy/75 leading-relaxed line-clamp-2">
              {product.short_description || product.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-sage/60 pt-3">
          <div className="flex items-baseline gap-2.5">
            <span className="text-lg font-bold text-brown">
              {formatPrice(displayPrice)}
            </span>
            {originalPrice !== null && (
              <span className="text-sm text-navy/50 line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isToggling}
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-60 ${
                wishlisted
                  ? 'border-brown bg-brown text-white'
                  : 'border-sage bg-white text-navy hover:border-brown hover:text-brown'
              }`}
            >
              <FontAwesomeIcon
                icon={wishlisted ? faHeartSolid : faHeartRegular}
                className="h-4 w-4"
              />
            </button>

            <button
              type="button"
              onClick={() => onQuickView?.(product)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-sage bg-white px-3.5 text-xs font-semibold text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
              <span>Quick View</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
