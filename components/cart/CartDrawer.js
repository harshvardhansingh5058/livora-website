'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCartShopping,
  faChevronLeft,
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

export default function CartDrawer() {
  const pathname = usePathname() || '/';
  const {
    items,
    hydrated,
    itemCount,
    subtotal,
    drawerOpen,
    openDrawer,
    closeDrawer,
    lastAddedKey,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const [removingKey, setRemovingKey] = useState('');
  const removeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    };
  }, []);

  const isHiddenRoute = HIDDEN_PATH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!hydrated || items.length === 0 || isHiddenRoute) {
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

  if (!drawerOpen) {
    return (
      <aside
        aria-label="Collapsed cart panel"
        className="hidden lg:flex sticky top-0 h-screen w-12 shrink-0 flex-col items-center border-l border-border bg-[#FAF6EE] py-5"
      >
        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Expand cart (${itemCount} items)`}
          title={`Open Cart (${itemCount})`}
          className="flex flex-col items-center gap-2.5 rounded-[2px] border border-border bg-white px-2 py-3 text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
        >
          <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3 text-muted" />
          <FontAwesomeIcon icon={faCartShopping} className="h-4 w-4 text-navy" />
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-navy px-1 text-[11px] font-bold text-white">
            {itemCount}
          </span>
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Docked shopping cart"
      className="hidden lg:flex sticky top-0 h-screen w-[330px] shrink-0 flex-col border-l border-border bg-white"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3.5 bg-[#FAF6EE]/70">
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

      {/* Items */}
      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
        {items.map((item, idx) => {
          const isRemoving = removingKey === item.key;
          const isHighlighted = lastAddedKey === item.key;
          const productHref = item.slug
            ? `/product-details/${item.slug}`
            : '/products';

          return (
            <article
              key={item.key}
              style={{ animationDelay: `${Math.min(idx, 8) * 35}ms` }}
              className={`animate-drawer-item flex gap-3 rounded-[2px] border p-2.5 text-left transition-all duration-200 ${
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
                className="block h-16 w-16 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface"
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
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="inline-flex h-full w-7 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faMinus} className="h-2.5 w-2.5" />
                    </button>
                    <span className="w-7 text-center text-[12px] font-medium text-navy tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="inline-flex h-full w-7 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer"
                    >
                      <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" />
                    </button>
                  </div>

                  <span className="text-[12px] font-bold text-navy tabular-nums">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-[#FAF6EE]/60 px-4 py-3.5 space-y-3">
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
          <Link
            href="/checkout"
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] bg-navy px-3 text-[11px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
          >
            <span>Checkout</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </aside>
  );
}
