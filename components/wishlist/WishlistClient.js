'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import { useFocusTrap } from '@/lib/useFocusTrap';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { ProductGridSkeleton, Skeleton } from '@/components/ui/Skeleton';

function WishlistCard({ item, baseUrl, onRequestRemove }) {
  const [imgError, setImgError] = useState(false);

  const { displayPrice, originalPrice } = getProductPricing(item);
  const isOutOfStock = item.in_stock === false;
  const href = item.slug ? `/product-details/${item.slug}` : '/products';
  const resolvedImage = imgError
    ? PLACEHOLDER_IMAGE
    : imageUrl(baseUrl, item.image);

  return (
    <article className="group flex flex-col overflow-hidden rounded-[2px] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.08)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-shadow duration-150">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-white">
        <Link href={href} className="block h-full w-full">
          <img
            src={resolvedImage}
            alt={item.name || 'Wishlist product'}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-center justify-between px-4 pb-4 pt-3 text-center">
        <div className="w-full space-y-1">
          <h2 className="font-serif text-[15px] font-bold text-navy leading-[1.3] line-clamp-2 min-h-[2.6em]">
            <Link href={href} className="hover:underline">
              {item.name}
            </Link>
          </h2>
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

          {isOutOfStock && (
            <p className="text-[12px] font-medium text-muted">Out of stock</p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <Link
              href={href}
              className="flex-1 inline-flex h-10 items-center justify-center rounded-[2px] bg-btn-grey px-3 text-[12px] font-medium text-body hover:bg-navy hover:text-white transition-colors duration-150"
            >
              View Details
            </Link>

            <button
              type="button"
              onClick={() => onRequestRemove(item)}
              aria-label={`Remove ${item.name} from wishlist`}
              className="inline-flex h-10 items-center justify-center rounded-[2px] border border-navy bg-white px-3 text-[12px] font-medium text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
            >
              Remove
            </button>
          </div>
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
  const confirmDialogRef = useRef(null);
  useFocusTrap(Boolean(confirmItem), confirmDialogRef, () => setConfirmItem(null));

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login-register?redirect=/wishlist');
    }
  }, [authLoading, isAuthenticated, router]);

  const handleConfirmRemove = () => {
    const target = confirmItem;
    setConfirmItem(null);
    if (target) {
      toggleWishlist(target);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <section className="livora-outer py-10 md:py-16">
        <Container className="space-y-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-10 w-56" />
          <ProductGridSkeleton count={4} />
        </Container>
      </section>
    );
  }

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Breadcrumb items={[{ label: 'My Wishlist' }]} />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4 text-left">
        <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
          My Wishlist
        </h1>

        {!loading && !error && (
          <p className="text-[13px] text-muted">
            {items.length} {items.length === 1 ? 'item' : 'items'} saved
          </p>
        )}
      </div>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : error ? (
        <ErrorState
          title="Unable to load wishlist"
          message={error}
          onRetry={refreshWishlist}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Save furniture items while browsing to compare and revisit them later."
          actionLabel="Browse products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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

      {confirmItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-wishlist-title"
          onClick={() => setConfirmItem(null)}
        >
          <div
            ref={confirmDialogRef}
            tabIndex={-1}
            className="relative w-full max-w-md rounded-[2px] border border-border bg-white p-6 space-y-4 text-left shadow-[0_4px_16px_rgba(0,0,0,0.08)] focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setConfirmItem(null)}
              aria-label="Close confirmation dialog"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-[2px] border border-border bg-white text-navy cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
            </button>

            <div className="space-y-2 pr-8">
              <h2
                id="remove-wishlist-title"
                className="font-serif text-[16px] font-bold text-navy"
              >
                Remove from Wishlist
              </h2>
              <p className="text-[14px] text-body leading-[1.5]">
                Are you sure you want to remove this product from Wishlist?
              </p>
              {confirmItem.name && (
                <p className="text-[14px] font-medium text-navy">
                  {confirmItem.name}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="h-10 rounded-[2px] border border-navy bg-white px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRemove}
                className="h-10 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
      </Container>
    </section>
  );
}
