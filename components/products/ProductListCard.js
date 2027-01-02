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
import { formatPrice, getProductPricing, getProductStockStatus } from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';
import AddToCartButton from '@/components/product/AddToCartButton';

export default function ProductListCard({ product, baseUrl = '', onQuickView }) {
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const [imgError, setImgError] = useState(false);

  if (!product) return null;

  const { displayPrice, originalPrice, discountPercent } =
    getProductPricing(product);
  const stockStatus = getProductStockStatus(product);
  const isOutOfStock = stockStatus.isOutOfStock;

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
    <article className="group flex flex-col sm:flex-row gap-5 border-b border-border py-5 first:pt-0 text-left">
      <div className="relative aspect-[4/3] sm:w-56 shrink-0 overflow-hidden bg-surface border border-border">
        <Link href={productHref} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={product.name || 'Furniture product'}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {discountPercent > 0 && !isOutOfStock && (
          <span className="absolute left-2.5 top-2.5 bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-white">
            -{discountPercent}%
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute left-2.5 top-2.5 bg-white border border-border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-navy">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-4 py-0.5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.7px] text-muted">
            <span>{categoryName}</span>
            {product.brand_id?.name && (
              <>
                <span aria-hidden="true">/</span>
                <span>{product.brand_id.name}</span>
              </>
            )}
          </div>

          <h3 className="font-serif text-[18px] md:text-[20px] font-bold text-navy leading-[1.25]">
            <Link href={productHref} className="hover:underline">
              {product.name}
            </Link>
          </h3>

          {(product.short_description || product.description) && (
            <p className="max-w-xl text-[13px] md:text-[14px] text-body leading-[1.6] line-clamp-2">
              {product.short_description || product.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="text-[16px] font-bold text-navy">
              {formatPrice(displayPrice)}
            </span>
            {originalPrice !== null && (
              <span className="text-[13px] text-muted line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
            <span
              className={`text-[11px] font-semibold ${
                stockStatus.tone === 'out'
                  ? 'text-[#b91c1c]'
                  : stockStatus.tone === 'low'
                    ? 'text-[#8C6239]'
                    : 'text-emerald-700'
              }`}
            >
              {stockStatus.label}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isToggling}
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`inline-flex h-9 w-9 items-center justify-center border transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
                wishlisted
                  ? 'border-navy bg-navy text-white'
                  : 'border-border bg-white text-navy hover:border-navy'
              }`}
            >
              <FontAwesomeIcon
                icon={wishlisted ? faHeartSolid : faHeartRegular}
                className="h-3.5 w-3.5"
              />
            </button>

            <button
              type="button"
              onClick={() => onQuickView?.(product)}
              className="inline-flex h-9 items-center gap-1.5 border border-border bg-white px-3 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
              <span>Quick View</span>
            </button>

            <AddToCartButton
              product={product}
              baseUrl={baseUrl}
              className="inline-flex h-9 items-center justify-center bg-navy px-4 text-[11px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
