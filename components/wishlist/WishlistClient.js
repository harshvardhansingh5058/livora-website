'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faHeart,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import Breadcrumb from '@/components/ui/Breadcrumb';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

function WishlistCard({ item, baseUrl, onRequestRemove }) {
  const [imgError, setImgError] = useState(false);

  const { displayPrice, originalPrice, discountPercent, hasDiscount } =
    getProductPricing(item);
  const isOutOfStock = item.in_stock === false;
  const href = item.slug ? `/product-details/${item.slug}` : '/products';
  const resolvedImage = imgError
    ? PLACEHOLDER_IMAGE
    : imageUrl(baseUrl, item.image);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-sage bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-brown/60 hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-soft">
        <Link href={href} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={item.name || 'Wishlist product'}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {hasDiscount && discountPercent > 0 && (
            <span className="rounded-full bg-brown px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              {discountPercent}% OFF
            </span>
          )}
          {isOutOfStock && (
            <span className="rounded-full bg-navy/90 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              Out of stock
            </span>
          )}
        </div>
      </div>

      {/* Info & Actions */}
      <div className="flex flex-1 flex-col justify-between p-4 gap-4">
        <div className="space-y-2 text-center">
          <h2 className="font-serif text-base font-semibold text-navy leading-snug line-clamp-2">
            <Link href={href} className="hover:text-brown transition-colors">
              {item.name}
            </Link>
          </h2>

          <div className="flex flex-wrap items-baseline justify-center gap-2">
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

        <div className="flex items-center gap-2 border-t border-sage/60 pt-3">
          <Link
            href={href}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors"
          >
            <span>View Details</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </Link>

          <button
            type="button"
            onClick={() => onRequestRemove(item)}
            aria-label={`Remove ${item.name} from wishlist`}
            title="Remove from wishlist"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-sage bg-white px-3 text-xs font-semibold text-red-700 hover:border-red-300 hover:bg-red-50 transition-colors cursor-pointer"
          >
            <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function WishlistClient() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const {
    items,
    baseUrl,
    loading,
    error,
    toggleWishlist,
    refreshWishlist,
  } = useWishlist();

  const [confirmItem, setConfirmItem] = useState(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login-register?redirect=/wishlist');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!confirmItem) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setConfirmItem(null);
    };
    document.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [confirmItem]);

  const handleConfirmRemove = () => {
    const target = confirmItem;
    setConfirmItem(null);
    if (target) {
      toggleWishlist(target);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-56" />
        <ProductGridSkeleton count={4} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-6">
      <Breadcrumb items={[{ label: 'My Wishlist' }]} />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sage pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Saved Collection
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
            My Wishlist
          </h1>
        </div>

        {!loading && !error && (
          <p className="text-sm font-medium text-navy/75">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved
          </p>
        )}
      </div>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : error ? (
        <ErrorState
          title="Unable to Load Wishlist"
          message={error}
          onRetry={refreshWishlist}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={faHeart}
          title="Your wishlist is empty"
          description="Browse our curated furniture collection and tap the heart icon to save pieces you love."
          actionLabel="Browse products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <WishlistCard
              key={item._id}
              item={item}
              baseUrl={baseUrl}
              onRequestRemove={setConfirmItem}
            />
          ))}
        </div>
      )}

      {/* Remove Confirmation Modal */}
      {confirmItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-wishlist-title"
          onClick={() => setConfirmItem(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-sage bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setConfirmItem(null)}
              aria-label="Close confirmation dialog"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-sage bg-white text-navy hover:text-brown cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="h-3.5 w-3.5" />
            </button>

            <div className="space-y-2 pr-6">
              <h2
                id="remove-wishlist-title"
                className="font-serif text-xl font-bold text-navy"
              >
                Remove from Wishlist
              </h2>
              <p className="text-sm text-navy/80 leading-relaxed">
                Are you sure you want to remove this product from Wishlist?
              </p>
              {confirmItem.name && (
                <p className="text-xs font-semibold text-brown">
                  {confirmItem.name}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="rounded-lg border border-sage bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-brown transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRemove}
                className="rounded-lg bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 transition-colors cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
