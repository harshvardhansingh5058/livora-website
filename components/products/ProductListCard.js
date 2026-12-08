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

  const productHref = product.slug
    ? `/product-details/${product.slug}`
    : '/products';
  const resolvedImage = imgError
    ? PLACEHOLDER_IMAGE
    : imageUrl(baseUrl, product.image);

  return (
    <article className="flex flex-col sm:flex-row overflow-hidden rounded-[2px] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-shadow duration-150">
      <div className="relative aspect-[4/3] sm:w-60 shrink-0 overflow-hidden bg-white">
        <Link href={productHref} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={product.name || 'Furniture product'}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5 gap-4 text-left">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
            <span>{categoryName}</span>
            {product.brand_id?.name && (
              <>
                <span>/</span>
                <span>{product.brand_id.name}</span>
              </>
            )}
          </div>

          <h3 className="font-serif text-[16px] font-bold text-navy leading-[1.2]">
            <Link href={productHref} className="hover:underline">
              {product.name}
            </Link>
          </h3>

          {(product.short_description || product.description) && (
            <p className="text-[14px] text-body leading-[1.5] line-clamp-2">
              {product.short_description || product.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3">
          <div className="flex flex-wrap items-baseline gap-2.5">
            {originalPrice !== null && (
              <span className="text-[13px] text-muted line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
            <span className="text-[16px] font-bold text-navy">
              {formatPrice(displayPrice)}
            </span>
            {isOutOfStock && (
              <span className="text-[12px] font-medium text-muted">
                Out of stock
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isToggling}
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-[2px] border transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
                wishlisted
                  ? 'border-navy bg-navy text-white'
                  : 'border-border bg-white text-navy hover:border-navy'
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
              className="inline-flex h-10 items-center gap-1.5 rounded-[2px] border border-border bg-white px-3 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
              <span>Quick View</span>
            </button>

            <Link
              href={productHref}
              className="inline-flex h-10 items-center justify-center rounded-[2px] bg-btn-grey px-4 text-[12px] font-medium text-body hover:bg-navy hover:text-white transition-colors duration-150"
            >
              View Details
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
