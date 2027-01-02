'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCartShopping,
  faChevronRight,
  faMinus,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER_IMAGE } from '@/lib/image';

const HIDDEN_PATH_PREFIXES = [
  '/cart',
  '/checkout',
  '/thank-you',
  '/login',
  '/login-register',
  '/register',
  '/forgot-password',
  '/reset-password',
];

export function isCartPanelHiddenRoute(pathname = '/') {
  return HIDDEN_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default function CartDrawer() {
  const pathname = usePathname() || '/';
  const {
    items,
    hydrated,
    itemCount,
    subtotal,
    hasStockIssue,
    drawerOpen,
    openDrawer,
    closeDrawer,
    lastAddedKey,
    lastAddedAt,
    updateQuantity,
    removeFromCart,
    refreshCartStock,
  } = useCart();

  const [mounted, setMounted] = useState(false);
  const [removingKey, setRemovingKey] = useState('');
  const [bounce, setBounce] = useState(false);
  const removeTimerRef = useRef(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!lastAddedAt) return undefined;
    setBounce(true);
    const timer = setTimeout(() => setBounce(false), 450);
    return () => clearTimeout(timer);
  }, [lastAddedAt]);

  useEffect(() => {
    if (hydrated && drawerOpen && items.length > 0) {
      refreshCartStock();
    }
  }, [hydrated, drawerOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const hiddenRoute = isCartPanelHiddenRoute(pathname);
  const shouldRender = mounted && hydrated && items.length > 0 && !hiddenRoute;

  if (!shouldRender) {
    return null;
  }

  const handleRemove = (key) => {
    if (removingKey) return;
    setRemovingKey(key);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    removeTimerRef.current = setTimeout(() => {
      removeFromCart(key);
      setRemovingKey('');
    }, 220);
  };

  return createPortal(
    <>
      {/* Fixed Right Docked Panel (Desktop 1024px+ only) */}
      <aside
        aria-label="Docked shopping cart"
        aria-hidden={!drawerOpen}
        className={`hidden lg:flex fixed top-0 right-0 z-[60] h-[100dvh] w-[340px] flex-col border-l border-border bg-white shadow-[-6px_0_24px_rgba(10,41,71,0.08)] transition-[transform,opacity] duration-[350ms] ease-in-out motion-reduce:transition-none ${
          drawerOpen
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : 'translate-x-full opacity-0 pointer-events-none'
        }`}
      >
        {/* Fixed Panel Title */}
        <div className="shrink-0 flex items-center justify-between border-b border-border px-4 py-3.5 bg-[#FAF6EE]/75">
          <h2 className="font-serif text-[17px] font-bold text-navy">
            Your Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Collapse cart panel"
            title="Collapse cart"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
          >
            <FontAwesomeIcon icon={faChevronRight} className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable Item List */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
          {items.map((item) => {
            const isRemoving = removingKey === item.key;
            const isHighlighted = lastAddedKey === item.key;
            const productHref = item.slug
              ? `/product-details/${item.slug}`
              : '/products';

            return (
              <article
                key={item.key}
                className={`flex gap-3 rounded-[2px] border p-2.5 text-left transition-[transform,opacity,background-color,border-color] duration-200 motion-reduce:transition-none ${
                  isRemoving
                    ? 'translate-x-6 opacity-0'
                    : 'translate-x-0 opacity-100'
                } ${
                  isHighlighted
                    ? 'border-[#8C6239]/50 bg-[#FAF6EE]'
                    : 'border-border bg-white'
                }`}
              >
                <Link
                  href={productHref}
                  className="block h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <img
                    src={item.image || PLACEHOLDER_IMAGE}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={productHref}
                        className="font-serif text-[13px] font-bold text-navy hover:underline block truncate"
                      >
                        {item.name}
                      </Link>
                      {(item.colour || item.size) && (
                        <p className="text-[11px] text-muted truncate">
                          {[item.colour, item.size].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      <p className="text-[12px] font-bold text-navy mt-0.5 tabular-nums">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] text-muted hover:bg-surface hover:text-navy transition-colors duration-150 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-7 items-center rounded-[2px] border border-border bg-white">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(item.key, Math.max(1, item.quantity - 1))
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="inline-flex h-full w-7 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <FontAwesomeIcon icon={faMinus} className="h-2.5 w-2.5" />
                      </button>
                      <span className="w-7 text-center text-[12px] font-medium text-navy tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={
                          typeof item.stock === 'number' &&
                          item.quantity >= item.stock
                        }
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="inline-flex h-full w-7 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" />
                      </button>
                    </div>

                    <span className="text-[12px] font-bold text-navy tabular-nums">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>

                  {typeof item.stock === 'number' && item.stock <= 0 ? (
                    <p className="text-[11px] font-semibold text-[#b91c1c]">
                      Out of Stock — remove to continue
                    </p>
                  ) : typeof item.stock === 'number' &&
                    item.quantity >= item.stock ? (
                    <p className="text-[11px] font-medium text-[#8C6239]">
                      Only {item.stock} available
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>

        {/* Fixed Panel Footer */}
        <div className="shrink-0 border-t border-border bg-[#FAF6EE]/70 px-4 py-3.5 space-y-3">
          {hasStockIssue && (
            <p className="rounded-[2px] border border-[#b91c1c]/30 bg-[#fef2f2] px-2.5 py-1.5 text-[11px] text-[#b91c1c]">
              Some items exceed available stock. Adjust quantities before checkout.
            </p>
          )}
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-body">Subtotal</span>
            <span className="font-serif text-[17px] font-bold text-navy tabular-nums">
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/cart"
              className="inline-flex h-9 items-center justify-center rounded-[2px] border border-navy bg-white px-3 text-[11px] font-medium uppercase tracking-[0.6px] text-navy hover:bg-surface transition-colors duration-150"
            >
              View Cart
            </Link>
            {hasStockIssue ? (
              <span
                aria-disabled="true"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] bg-navy/40 px-3 text-[11px] font-medium uppercase tracking-[0.6px] text-white cursor-not-allowed"
              >
                <span>Checkout</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </span>
            ) : (
              <Link
                href="/checkout"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] bg-navy px-3 text-[11px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                <span>Checkout</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Collapsed Floating Round Button (Desktop 1024px+ only) */}
      <div
        className={`hidden lg:flex fixed bottom-6 right-6 z-[60] items-center gap-3 group transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none ${
          !drawerOpen
            ? 'scale-100 opacity-100 delay-150 pointer-events-auto'
            : 'scale-75 opacity-0 delay-0 pointer-events-none'
        }`}
      >
        <span className="pointer-events-none rounded-[2px] border border-border bg-white px-3 py-1.5 text-[12px] font-bold text-navy shadow-[0_4px_14px_rgba(10,41,71,0.14)] opacity-0 translate-x-2 transition-[transform,opacity] duration-200 group-hover:opacity-100 group-hover:translate-x-0 motion-reduce:transition-none whitespace-nowrap tabular-nums">
          {formatPrice(subtotal)}
        </span>

        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Open cart (${itemCount} items)`}
          className={`relative flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#0A2947] text-white shadow-[0_8px_24px_rgba(10,41,71,0.28)] hover:bg-navy-hover transition-transform duration-150 active:scale-95 cursor-pointer ${
            bounce ? 'animate-cart-bounce' : ''
          }`}
        >
          <FontAwesomeIcon icon={faCartShopping} className="h-5 w-5" />
          <span
            className={`absolute -right-1 -top-1 flex h-6 min-w-[24px] items-center justify-center rounded-full bg-[#8C6239] px-1.5 text-[11px] font-bold text-white shadow-sm ${
              bounce ? 'animate-cart-bounce' : ''
            }`}
          >
            {itemCount}
          </span>
        </button>
      </div>
    </>,
    document.body
  );
}
