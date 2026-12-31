'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faBoxOpen } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER_IMAGE } from '@/lib/image';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

function formatOrderDate(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'Delivered':
      return 'border-[#0A2947] bg-[#0A2947] text-white';
    case 'Shipped':
      return 'border-[#8C6239] bg-[#FAF6EE] text-[#8C6239]';
    default:
      return 'border-border bg-surface text-navy';
  }
}

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { orders, hydrated } = useCart();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login?redirect=/orders');
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !isAuthenticated) {
    return (
      <section className="livora-outer bg-[#FAF6EE]/50 py-10 md:py-14">
        <Container className="space-y-6">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-44 w-full rounded-[2px]" />
        </Container>
      </section>
    );
  }

  return (
    <section className="livora-outer bg-[#FAF6EE]/50 py-10 md:py-14">
      <Container className="space-y-8">
        <div className="space-y-2 border-b border-border pb-5">
          <Breadcrumb items={[{ label: 'My Orders' }]} />
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="font-serif text-[28px] md:text-[34px] font-bold text-navy">
              My Orders
            </h1>
            {hydrated && (
              <p className="text-[13px] text-muted">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </p>
            )}
          </div>
        </div>

        {!hydrated ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, idx) => (
              <Skeleton key={idx} className="h-44 w-full rounded-[2px]" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="mx-auto max-w-[520px] rounded-[2px] border border-border bg-white px-6 py-12 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF6EE] border border-border text-navy">
              <FontAwesomeIcon icon={faBoxOpen} className="h-6 w-6" />
            </div>
            <h2 className="font-serif text-[22px] font-bold text-navy">
              No orders yet
            </h2>
            <p className="text-[13px] text-body">
              Once you place an order, it will appear here with its status and items.
            </p>
            <Link
              href="/products"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
            >
              <span>Continue Shopping</span>
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-[2px] border border-border bg-white text-left overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3.5 text-[13px]">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.6px] text-muted block">
                        Order ID
                      </span>
                      <span className="font-bold text-navy">{order.id}</span>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.6px] text-muted block">
                        Date
                      </span>
                      <span className="text-body">
                        {formatOrderDate(order.date)}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] uppercase tracking-[0.6px] text-muted block">
                        Total
                      </span>
                      <span className="font-bold text-navy tabular-nums">
                        {formatPrice(order.total)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center rounded-[2px] border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.6px] ${getStatusBadgeClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="divide-y divide-border px-5 py-2">
                  {order.items?.map((item, idx) => {
                    const productHref = item.slug
                      ? `/product-details/${item.slug}`
                      : '/products';
                    return (
                      <div
                        key={item.key || idx}
                        className="flex items-center gap-4 py-3"
                      >
                        <img
                          src={item.image || PLACEHOLDER_IMAGE}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.src = PLACEHOLDER_IMAGE;
                          }}
                          className="h-14 w-16 shrink-0 rounded-[2px] border border-border object-cover bg-surface"
                        />
                        <div className="min-w-0 flex-1">
                          {item.slug ? (
                            <Link
                              href={productHref}
                              className="text-[14px] font-medium text-navy hover:underline block truncate"
                            >
                              {item.name}
                            </Link>
                          ) : (
                            <p className="text-[14px] font-medium text-navy truncate">
                              {item.name}
                            </p>
                          )}
                          <p className="text-[12px] text-muted">
                            Qty: {item.quantity}
                            {item.colour ? ` · ${item.colour}` : ''}
                            {item.size ? ` · ${item.size}` : ''}
                          </p>
                        </div>
                        <p className="text-[13px] font-bold text-navy tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
