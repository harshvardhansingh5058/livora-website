'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCartShopping,
  faMinus,
  faPlus,
  faTrash,
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER_IMAGE } from '@/lib/image';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

export default function CartPage() {
  const {
    items,
    hydrated,
    itemCount,
    subtotal,
    shipping,
    total,
    hasStockIssue,
    freeShippingThreshold,
    updateQuantity,
    removeFromCart,
    refreshCartStock,
  } = useCart();

  useEffect(() => {
    if (hydrated && items.length > 0) {
      refreshCartStock();
    }
  }, [hydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="livora-outer bg-[#FAF6EE]/50 py-10 md:py-14">
      <Container className="space-y-8">
        <div className="space-y-2 border-b border-border pb-5">
          <Breadcrumb items={[{ label: 'Cart' }]} />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-serif text-[28px] md:text-[34px] font-bold text-navy">
              Shopping Cart
            </h1>
            {hydrated && itemCount > 0 && (
              <p className="text-[13px] text-muted">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </p>
            )}
          </div>
        </div>

        {!hydrated ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 rounded-[2px] border border-border bg-white p-4"
                >
                  <Skeleton className="h-24 w-28 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-9 w-28" />
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:col-span-4">
              <Skeleton className="h-64 w-full rounded-[2px]" />
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="mx-auto max-w-[520px] rounded-[2px] border border-border bg-white px-6 py-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF6EE] border border-border text-navy">
              <FontAwesomeIcon icon={faCartShopping} className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif text-[22px] font-bold text-navy">
                Your cart is empty
              </h2>
              <p className="text-[13px] text-body">
                Browse our furniture collection and add pieces you love to your cart.
              </p>
            </div>
            <Link
              href="/products"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
            >
              <span>Continue Shopping</span>
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {items.map((item) => {
                const productHref = item.slug
                  ? `/product-details/${item.slug}`
                  : '/products';
                const itemTotal = (Number(item.price) || 0) * (Number(item.quantity) || 1);

                return (
                  <article
                    key={item.key}
                    className="flex flex-col sm:flex-row gap-4 rounded-[2px] border border-border bg-white p-4 text-left"
                  >
                    <Link
                      href={productHref}
                      className="block aspect-[4/3] w-full sm:w-32 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface hover:opacity-90 transition-opacity cursor-pointer"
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

                    <div className="flex flex-1 flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <h2 className="font-serif text-[16px] md:text-[17px] font-bold text-navy leading-[1.3]">
                            <Link href={productHref} className="hover:underline">
                              {item.name}
                            </Link>
                          </h2>
                          {(item.colour || item.size) && (
                            <p className="text-[12px] text-muted">
                              {[
                                item.colour ? `Color: ${item.colour}` : '',
                                item.size ? `Size: ${item.size}` : '',
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                          <p className="text-[13px] font-medium text-body">
                            {formatPrice(item.price)} each
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.name} from cart`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-border text-muted hover:border-navy hover:text-navy transition-colors duration-150 cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faTrash} className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/70">
                        <div className="inline-flex h-9 items-center rounded-[2px] border border-border bg-white">
                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(item.key, Math.max(1, item.quantity - 1))
                            }
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="inline-flex h-full w-9 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <FontAwesomeIcon icon={faMinus} className="h-3 w-3" />
                          </button>
                          <span className="w-9 text-center text-[13px] font-medium text-navy tabular-nums">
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
                            className="inline-flex h-full w-9 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-[11px] uppercase tracking-[0.6px] text-muted">
                            Item Total
                          </p>
                          <p className="text-[15px] font-bold text-navy tabular-nums">
                            {formatPrice(itemTotal)}
                          </p>
                        </div>
                      </div>

                      {typeof item.stock === 'number' && item.stock <= 0 ? (
                        <p className="text-[12px] font-semibold text-[#b91c1c]">
                          Out of Stock — please remove this item to proceed
                        </p>
                      ) : typeof item.stock === 'number' &&
                        item.quantity > item.stock ? (
                        <p className="text-[12px] font-semibold text-[#b91c1c]">
                          Only {item.stock} available — please reduce quantity
                        </p>
                      ) : typeof item.stock === 'number' &&
                        item.quantity === item.stock ? (
                        <p className="text-[12px] font-medium text-[#8C6239]">
                          Only {item.stock} available
                        </p>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Order Summary */}
            <aside className="lg:col-span-4 rounded-[2px] border border-border bg-white p-6 space-y-5 text-left lg:sticky lg:top-6">
              <h2 className="font-serif text-[19px] font-bold text-navy border-b border-border pb-3">
                Order Summary
              </h2>

              <div className="space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between text-body">
                  <span>Subtotal</span>
                  <span className="font-medium text-navy tabular-nums">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-body">
                  <span>Shipping</span>
                  <span className="font-medium text-navy tabular-nums">
                    {shipping === 0 ? 'Free' : formatPrice(shipping)}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-[11px] text-[#8C6239]">
                    Free shipping on orders of {formatPrice(freeShippingThreshold)} or more.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="font-serif text-[16px] font-bold text-navy">
                  Total
                </span>
                <span className="text-[18px] font-bold text-navy tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>

              <div className="space-y-2.5">
                {hasStockIssue && (
                  <p
                    role="alert"
                    className="rounded-[2px] border border-[#b91c1c]/30 bg-[#fef2f2] px-3 py-2 text-[12px] text-[#b91c1c]"
                  >
                    Stock changed for one or more items. Please adjust or remove unavailable items to proceed.
                  </p>
                )}
                {hasStockIssue ? (
                  <span
                    aria-disabled="true"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-navy/40 px-5 text-[12px] font-medium uppercase tracking-[0.7px] text-white cursor-not-allowed"
                  >
                    <span>Proceed to Checkout</span>
                    <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                  </span>
                ) : (
                  <Link
                    href="/checkout"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.7px] text-white hover:bg-navy-hover transition-colors duration-150"
                  >
                    <span>Proceed to Checkout</span>
                    <FontAwesomeIcon icon={faArrowRight} className="h-3.5 w-3.5" />
                  </Link>
                )}
                <Link
                  href="/products"
                  className="inline-flex h-10 w-full items-center justify-center rounded-[2px] border border-border bg-white px-5 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150"
                >
                  Continue Shopping
                </Link>
              </div>
            </aside>
          </div>
        )}
      </Container>
    </section>
  );
}
