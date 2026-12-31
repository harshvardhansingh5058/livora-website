'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faBoxOpen,
  faCircleCheck,
} from '@fortawesome/free-solid-svg-icons';
import { formatPrice } from '@/lib/format';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import {
  fetchSingleOrder,
  formatPaymentMethod,
  getLastSavedOrder,
} from '@/lib/orders';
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

function ThankYouContent() {
  const searchParams = useSearchParams();
  const orderIdParam = (searchParams.get('orderId') || '').trim();

  const [order, setOrder] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const loadOrder = async () => {
      if (orderIdParam) {
        try {
          const apiOrder = await fetchSingleOrder(orderIdParam);
          if (active) {
            setOrder(apiOrder);
            setLoaded(true);
          }
          return;
        } catch {
          // Fall back to last saved order if API lookup fails
        }
      }

      if (active) {
        setOrder(getLastSavedOrder());
        setLoaded(true);
      }
    };

    loadOrder();
    return () => {
      active = false;
    };
  }, [orderIdParam]);

  if (!loaded) {
    return (
      <div className="mx-auto max-w-[760px] space-y-6">
        <Skeleton className="h-44 w-full rounded-[2px]" />
        <Skeleton className="h-64 w-full rounded-[2px]" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-[520px] rounded-[2px] border border-border bg-white px-6 py-12 text-center space-y-4">
        <h1 className="font-serif text-[24px] font-bold text-navy">
          No recent order found
        </h1>
        <p className="text-[13px] text-body">
          You can view your past orders or continue browsing our furniture collection.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/orders"
            className="inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-5 text-[12px] font-medium text-white hover:bg-navy-hover transition-colors duration-150"
          >
            View My Orders
          </Link>
          <Link
            href="/products"
            className="inline-flex h-10 items-center justify-center rounded-[2px] border border-border bg-white px-5 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const displayOrderId = order.orderId || order.id || order._id;
  const orderDate = order.createdAt || order.date;
  const shippingCost = order.shippingCharge ?? order.shipping ?? 0;
  const email = order.billingAddress?.email || order.shippingAddress?.email || '';
  const addr = order.shippingAddress || order.billingAddress || {};

  return (
    <div className="mx-auto max-w-[780px] space-y-6 text-left">
      {/* Success Banner */}
      <div className="animate-toast-in rounded-[2px] border border-border bg-white p-6 md:p-8 text-center space-y-3">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF6EE] border border-border text-navy">
          <FontAwesomeIcon icon={faCircleCheck} className="h-7 w-7 text-[#0A2947]" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[1.2px] text-[#8C6239]">
          Order Confirmed
        </p>
        <h1 className="font-serif text-[26px] md:text-[32px] font-bold text-navy">
          Thank you for your order!
        </h1>
        <p className="text-[14px] text-body">
          Order ID:{' '}
          <span className="font-bold text-navy">{displayOrderId}</span>
          {orderDate ? ` · Placed on ${formatOrderDate(orderDate)}` : ''}
        </p>
        {email && (
          <p className="text-[13px] text-muted">
            A confirmation email will be sent to{' '}
            <span className="font-medium text-navy">{email}</span>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <Link
            href="/orders"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
          >
            <FontAwesomeIcon icon={faBoxOpen} className="h-3.5 w-3.5" />
            <span>View My Orders</span>
          </Link>
          <Link
            href="/products"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] border border-navy bg-white px-5 text-[12px] font-medium uppercase tracking-[0.6px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
          >
            <span>Continue Shopping</span>
            <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Order Details */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-7 rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-4">
          <h2 className="font-serif text-[18px] font-bold text-navy border-b border-border pb-2.5">
            Ordered Items
          </h2>

          <div className="divide-y divide-border">
            {order.items?.map((item, idx) => (
              <div
                key={item.product || item.key || idx}
                className="flex items-center gap-3 py-3 first:pt-0"
              >
                <img
                  src={imageUrl('', item.image) || PLACEHOLDER_IMAGE}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-14 w-16 shrink-0 rounded-[2px] border border-border object-cover bg-surface"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-medium text-navy truncate">
                    {item.name}
                  </p>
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
            ))}
          </div>

          <div className="space-y-1.5 border-t border-border pt-3 text-[13px]">
            <div className="flex justify-between text-body">
              <span>Subtotal</span>
              <span className="font-medium text-navy tabular-nums">
                {formatPrice(order.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-body">
              <span>Shipping</span>
              <span className="font-medium text-navy tabular-nums">
                {shippingCost === 0 ? 'Free' : formatPrice(shippingCost)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2.5">
              <span className="font-serif text-[16px] font-bold text-navy">
                Total
              </span>
              <span className="text-[17px] font-bold text-navy tabular-nums">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-4">
          <h2 className="font-serif text-[18px] font-bold text-navy border-b border-border pb-2.5">
            Delivery Details
          </h2>
          <div className="space-y-1 text-[13px] text-body">
            <p className="font-bold text-navy">{addr.fullName}</p>
            <p>{addr.address}</p>
            <p>
              {[addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}
            </p>
            <p>{addr.country}</p>
            {addr.phone && <p className="pt-1">Phone: {addr.phone}</p>}
          </div>
          <div className="border-t border-border pt-3 text-[13px]">
            <p className="text-muted">Payment Method</p>
            <p className="font-medium text-navy">
              {formatPaymentMethod(order.paymentMethod)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThankYouPage() {
  return (
    <section className="livora-outer bg-[#FAF6EE]/50 py-10 md:py-14">
      <Container className="space-y-6">
        <Breadcrumb items={[{ label: 'Order Confirmation' }]} />
        <Suspense
          fallback={
            <div className="mx-auto max-w-[760px] space-y-6">
              <Skeleton className="h-44 w-full rounded-[2px]" />
              <Skeleton className="h-64 w-full rounded-[2px]" />
            </div>
          }
        >
          <ThankYouContent />
        </Suspense>
      </Container>
    </section>
  );
}
