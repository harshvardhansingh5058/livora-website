'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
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

export default function EditorialProductCard({
  product,
  baseUrl = '',
  onQuickView,
}) {
  const prefersReducedMotion = useReducedMotion();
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
    <motion.article
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
      whileInView={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col text-left"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-border/80 bg-surface">
        <Link href={productHref} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={product.name || 'Furniture product'}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {isOutOfStock ? (
          <span className="absolute left-2.5 top-2.5 border border-border bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.6px] text-navy">
            Out of Stock
          </span>
        ) : discountPercent > 0 ? (
          <span className="absolute left-2.5 top-2.5 bg-navy px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.6px] text-[#F5ECDC]">
            -{discountPercent}%
          </span>
        ) : null}

        <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product);
            }}
            disabled={isToggling}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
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

          {onQuickView && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(product);
              }}
              aria-label={`Quick view ${product.name}`}
              title="Quick View"
              className="hidden md:flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-navy opacity-0 transition-opacity duration-150 hover:border-navy group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
            >
              <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 pt-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.8px] text-[#8C6239] truncate">
              {categoryName}
            </p>
            <span
              className={`shrink-0 text-[10px] font-semibold ${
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
          <h3 className="font-serif text-[15px] md:text-[16px] font-bold text-navy leading-[1.3] line-clamp-2">
            <Link href={productHref} className="relative inline-block">
              <span>{product.name}</span>
              <span className="block h-[1.5px] w-full origin-left scale-x-0 bg-navy transition-transform duration-200 group-hover:scale-x-100" />
            </Link>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5 border-t border-border/60">
          <div className="flex flex-wrap items-baseline gap-2 pt-2">
            <span className="text-[14px] font-bold text-navy tabular-nums">
              {formatPrice(displayPrice)}
            </span>
            {originalPrice !== null && (
              <span className="text-[12px] text-muted line-through tabular-nums">
                {formatPrice(originalPrice)}
              </span>
            )}
          </div>

          <AddToCartButton
            product={product}
            baseUrl={baseUrl}
            stopPropagation
            outOfStockLabel="Sold Out"
            iconClassName="h-3 w-3"
            className="mt-2 inline-flex h-8 items-center rounded-[2px] border border-navy bg-white px-2.5 text-[11px] font-medium text-navy hover:bg-navy hover:text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </motion.article>
  );
}
