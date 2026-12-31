'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCartShopping,
  faMinus,
  faPlus,
  faTrash,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER_IMAGE } from '@/lib/image';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    drawerOpen,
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

  useEffect(() => {
    if (!drawerOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeDrawer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [drawerOpen, closeDrawer]);

  const handleRemove = (key) => {
    if (removingKey) return;
    setRemovingKey(key);
    if (removeTimerRef.current) clearTimeout(removeTimerRef.current);
    removeTimerRef.current = setTimeout(() => {
      removeFromCart(key);
      setRemovingKey('');
    }, 220);
  };

  return (
    <div
      aria-hidden={!drawerOpen}
      className={`hidden lg:block fixed inset-0 z-50 transition-opacity duration-300 ${
        drawerOpen
          ? 'pointer-events-auto opacity-100'
          : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Dark Overlay */}
      <div
        onClick={closeDrawer}
        className="absolute inset-0 bg-[#0A2947]/45 backdrop-blur-[1px]"
      />

      {/* Right Slide-In Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart drawer"
        className={`absolute right-0 top-0 flex h-full w-full sm:w-[400px] flex-col bg-white border-l border-border shadow-[-8px_0_30px_rgba(10,41,71,0.14)] transition-transform duration-300 ease-out ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4 bg-[#FAF6EE]/60">
          <h2 className="font-serif text-[18px] font-bold text-navy">
            Your Cart ({itemCount} {itemCount === 1 ? 'item' : 'items'})
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart drawer"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-white text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
          >
            <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-10 space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF6EE] border border-border text-navy">
                <FontAwesomeIcon icon={faCartShopping} className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-[18px] font-bold text-navy">
                  Your cart is empty
                </p>
                <p className="text-[13px] text-body">
                  Add furniture pieces to see them here.
                </p>
              </div>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                <span>Continue Shopping</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item, idx) => {
                const isRemoving = removingKey === item.key;
                const isHighlighted = lastAddedKey === item.key;
                const productHref = item.slug
                  ? `/product-details/${item.slug}`
                  : '/products';

                return (
                  <article
                    key={`${item.key}-${drawerOpen ? 'open' : 'closed'}`}
                    style={{ animationDelay: `${Math.min(idx, 8) * 45}ms` }}
                    className={`animate-drawer-item flex gap-3 rounded-[2px] border p-3 text-left transition-all duration-200 ${
                      isRemoving
                        ? 'translate-x-8 opacity-0'
                        : 'translate-x-0 opacity-100'
                    } ${
                      isHighlighted
                        ? 'border-[#8C6239]/50 bg-[#FAF6EE]'
                        : 'border-border bg-white'
                    }`}
                  >
                    <Link
                      href={productHref}
                      onClick={closeDrawer}
                      className="block h-20 w-20 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface"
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

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={productHref}
                            onClick={closeDrawer}
                            className="font-serif text-[14px] font-bold text-navy hover:underline block truncate"
                          >
                            {item.name}
                          </Link>
                          {(item.colour || item.size) && (
                            <p className="text-[11px] text-muted truncate">
                              {[item.colour, item.size].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          <p className="text-[13px] font-bold text-navy mt-0.5 tabular-nums">
                            {formatPrice(item.price)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-muted hover:bg-surface hover:text-navy transition-colors duration-150 cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faTrash} className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex h-7 items-center rounded-[2px] border border-border bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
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
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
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
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border bg-[#FAF6EE]/50 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-body">Subtotal</span>
              <span className="font-serif text-[18px] font-bold text-navy tabular-nums">
                {formatPrice(subtotal)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="inline-flex h-10 items-center justify-center rounded-[2px] border border-navy bg-white px-4 text-[12px] font-medium uppercase tracking-[0.6px] text-navy hover:bg-surface transition-colors duration-150"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[2px] bg-navy px-4 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                <span>Checkout</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
