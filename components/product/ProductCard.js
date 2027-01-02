'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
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

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal'),
  { ssr: false }
);

export default function ProductCard({ product, baseUrl = '', onQuickView }) {
  const prefersReducedMotion = useReducedMotion();
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const [imgError, setImgError] = useState(false);
  const [localQuickViewOpen, setLocalQuickViewOpen] = useState(false);

  if (!product) return null;

  const { displayPrice, originalPrice } = getProductPricing(product);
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
      <motion.article
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
        whileInView={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="group flex flex-col overflow-hidden rounded-[2px] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-shadow duration-150"
      >
        {/* Image Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
          <Link href={productHref} className="block h-full w-full">
            <img
              src={resolvedImage}
              alt={product.name || 'Furniture product'}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </Link>

          {isOutOfStock && (
            <span className="absolute left-2.5 top-2.5 bg-white border border-border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.5px] text-navy">
              Out of Stock
            </span>
          )}

          <button
            type="button"
            onClick={handleQuickView}
            aria-label={`Quick view ${product.name}`}
            title="Quick View"
            className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-white text-navy transition-opacity duration-150 hover:border-navy cursor-pointer md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
          >
            <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Centered Content */}
        <div className="flex flex-1 flex-col items-center justify-between px-4 pb-4 pt-3 text-center">
          <div className="w-full space-y-1">
            <p className="text-[12px] text-muted truncate">{categoryName}</p>
            <h3 className="font-serif text-[15px] font-bold text-navy leading-[1.3] line-clamp-2 min-h-[2.6em]">
              <Link href={productHref} className="hover:underline">
                {product.name}
              </Link>
            </h3>
          </div>

          <div className="w-full space-y-2.5 mt-2">
            <div className="flex flex-wrap items-baseline justify-center gap-2">
              {originalPrice !== null && (
                <span className="text-[13px] text-muted line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
              <span className="text-[14px] font-bold text-navy">
                {formatPrice(displayPrice)}
              </span>
            </div>

            <p
              className={`text-[11px] font-medium ${
                stockStatus.tone === 'out'
                  ? 'text-[#b91c1c]'
                  : stockStatus.tone === 'low'
                    ? 'text-[#8C6239]'
                    : 'text-emerald-700'
              }`}
            >
              {stockStatus.label}
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleWishlist}
                disabled={isToggling}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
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

              <AddToCartButton
                product={product}
                baseUrl={baseUrl}
                stopPropagation
                className="flex-1 inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-3 text-[12px] font-medium text-white hover:bg-navy-hover cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </motion.article>

      {!onQuickView && localQuickViewOpen && (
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
