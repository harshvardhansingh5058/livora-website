'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faArrowsRotate,
  faBan,
  faBoxOpen,
  faCheck,
  faClock,
  faEye,
  faRotateLeft,
  faSpinner,
  faTruck,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import {
  cancelMyOrder,
  fetchMyOrders,
  fetchSingleOrder,
  formatOrderStatus,
  formatPaymentMethod,
  requestOrderExchange,
  requestOrderReturn,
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

function getStatusBadgeClass(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'delivered') return 'border-[#0A2947] bg-[#0A2947] text-white';
  if (s === 'shipped' || s === 'confirmed' || s === 'processing') {
    return 'border-[#8C6239] bg-[#FAF6EE] text-[#8C6239]';
  }
  if (s === 'cancelled') return 'border-[#b91c1c]/40 bg-[#fef2f2] text-[#b91c1c]';
  if (s === 'return_requested' || s === 'returned' || s === 'exchange_requested' || s === 'exchanged') {
    return 'border-[#8C6239]/50 bg-[#FAF6EE] text-[#8C6239]';
  }
  return 'border-border bg-surface text-navy';
}

const TIMELINE_STEPS = [
  { key: 'pending', label: 'Placed', icon: faClock },
  { key: 'confirmed', label: 'Confirmed', icon: faCheck },
  { key: 'shipped', label: 'Shipped', icon: faTruck },
  { key: 'delivered', label: 'Delivered', icon: faBoxOpen },
];

function normalizeStepKey(raw) {
  const s = String(raw || '').toLowerCase();
  return s === 'processing' ? 'confirmed' : s;
}

function getSpecialStateMeta(status, history = []) {
  const s = String(status || '').toLowerCase();
  const entry = [...history]
    .reverse()
    .find((h) => String(h?.orderStatus || '').toLowerCase() === s);
  const dateText = entry?.changedAt ? formatOrderDate(entry.changedAt) : '';

  if (s === 'cancelled') {
    return {
      label: 'Order Cancelled',
      icon: faBan,
      classes: 'border-[#b91c1c]/30 bg-[#fef2f2] text-[#b91c1c]',
      dateText,
      note: entry?.note || '',
    };
  }
  if (s === 'return_requested' || s === 'returned') {
    return {
      label: s === 'returned' ? 'Order Returned' : 'Return Requested',
      icon: faRotateLeft,
      classes: 'border-[#8C6239]/40 bg-[#FAF6EE] text-[#8C6239]',
      dateText,
      note: entry?.note || '',
    };
  }
  if (s === 'exchange_requested' || s === 'exchanged') {
    return {
      label: s === 'exchanged' ? 'Order Exchanged' : 'Exchange Requested',
      icon: faArrowsRotate,
      classes: 'border-[#0A2947]/30 bg-[#FAF6EE] text-navy',
      dateText,
      note: entry?.note || '',
    };
  }
  return null;
}

function OrderTrackingTimeline({ orderStatus, statusHistory = [] }) {
  const history = Array.isArray(statusHistory) ? statusHistory : [];
  const normalizedStatus = normalizeStepKey(orderStatus || 'pending');
  const specialState = getSpecialStateMeta(orderStatus, history);

  const stepIndexMap = { pending: 0, confirmed: 1, shipped: 2, delivered: 3 };
  let activeIndex = stepIndexMap[normalizedStatus] ?? -1;

  if (activeIndex === -1) {
    activeIndex = 0;
    for (const h of history) {
      const idx = stepIndexMap[normalizeStepKey(h?.orderStatus)];
      if (typeof idx === 'number' && idx > activeIndex) {
        activeIndex = idx;
      }
    }
  }

  const getStepDate = (stepKey) => {
    const found = history.find((h) => normalizeStepKey(h?.orderStatus) === stepKey);
    return found?.changedAt ? formatOrderDate(found.changedAt) : '';
  };

  return (
    <div className="space-y-3 border-t border-border bg-[#FAF6EE]/35 px-5 py-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TIMELINE_STEPS.map((step, idx) => {
          const completed = idx <= activeIndex;
          const isCurrent = !specialState && idx === activeIndex;
          const stepDate = getStepDate(step.key);

          return (
            <div key={step.key} className="flex items-start gap-2.5">
              <div
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[11px] transition-colors ${
                  completed
                    ? 'border-navy bg-navy text-white'
                    : 'border-border bg-white text-muted'
                } ${isCurrent ? 'ring-2 ring-navy/20' : ''}`}
              >
                <FontAwesomeIcon icon={step.icon} className="h-3 w-3" />
              </div>
              <div className="min-w-0">
                <p
                  className={`text-[12px] font-bold leading-tight ${
                    completed ? 'text-navy' : 'text-muted'
                  }`}
                >
                  {step.label}
                </p>
                {stepDate && (
                  <p className="text-[11px] text-muted mt-0.5">{stepDate}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {specialState && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-[2px] border px-3.5 py-2 text-[12px] ${specialState.classes}`}
        >
          <span className="inline-flex items-center gap-2 font-bold">
            <FontAwesomeIcon icon={specialState.icon} className="h-3.5 w-3.5" />
            <span>{specialState.label}</span>
          </span>
          <span className="text-[11px] opacity-85">
            {[specialState.dateText, specialState.note].filter(Boolean).join(' · ')}
          </span>
        </div>
      )}
    </div>
  );
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function isWithinReturnWindow(order) {
  if (!order) return false;
  let deliveredRaw = order.deliveredAt;
  if (!deliveredRaw && Array.isArray(order.statusHistory)) {
    const entry = [...order.statusHistory]
      .reverse()
      .find((h) => String(h?.orderStatus || '').toLowerCase() === 'delivered');
    deliveredRaw = entry?.changedAt;
  }
  if (!deliveredRaw) deliveredRaw = order.updatedAt;
  if (!deliveredRaw) return false;
  const ms = new Date(deliveredRaw).getTime();
  if (Number.isNaN(ms)) return false;
  return Date.now() - ms <= SEVEN_DAYS_MS;
}

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [detailOrder, setDetailOrder] = useState(null);
  const [detailLoadingId, setDetailLoadingId] = useState('');
  const [detailError, setDetailError] = useState('');

  const [actionModal, setActionModal] = useState(null); // { order, type: 'cancel' | 'return' | 'exchange' }
  const [actionReason, setActionReason] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSubmitting, setActionSubmitting] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await fetchMyOrders();
      setOrders(list);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your orders right now.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login?redirect=/orders');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      loadOrders();
    }
  }, [authLoading, isAuthenticated, loadOrders]);

  const handleViewDetails = async (order) => {
    const id = order.orderId || order._id;
    if (!id) return;
    setDetailError('');
    setDetailLoadingId(id);
    try {
      const freshOrder = await fetchSingleOrder(id);
      setDetailOrder(freshOrder);
    } catch (err) {
      setDetailError(getApiErrorMessage(err, 'Unable to load order details.'));
    } finally {
      setDetailLoadingId('');
    }
  };

  const openActionModal = (order, type) => {
    setActionModal({ order, type });
    setActionReason('');
    setActionError('');
  };

  const handleActionSubmit = async (e) => {
    e.preventDefault();
    if (!actionModal || actionSubmitting) return;
    const reason = actionReason.trim();
    if (!reason) {
      setActionError('Please enter a reason.');
      return;
    }

    const { order, type } = actionModal;
    const id = order.orderId || order._id;
    setActionError('');
    setActionSubmitting(true);

    try {
      const res =
        type === 'cancel'
          ? await cancelMyOrder(id, reason)
          : type === 'return'
            ? await requestOrderReturn(id, reason)
            : await requestOrderExchange(id, reason);

      if (res?.order) {
        setOrders((prev) =>
          prev.map((o) =>
            (o._id || o.orderId) === (res.order._id || res.order.orderId)
              ? res.order
              : o
          )
        );
        if (
          detailOrder &&
          (detailOrder._id || detailOrder.orderId) ===
            (res.order._id || res.order.orderId)
        ) {
          setDetailOrder(res.order);
        }
      } else {
        await loadOrders();
      }

      showToast(res?.message || 'Order updated successfully', 'success');
      setActionModal(null);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to update order right now.');
      setActionError(msg);
      showToast(msg, 'error');
    } finally {
      setActionSubmitting(false);
    }
  };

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
            {!loading && !error && (
              <p className="text-[13px] text-muted">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'}
              </p>
            )}
          </div>
        </div>

        {detailError && (
          <div
            role="alert"
            className="rounded-[2px] border border-[#b91c1c]/30 bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]"
          >
            {detailError}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, idx) => (
              <Skeleton key={idx} className="h-44 w-full rounded-[2px]" />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-start gap-3 rounded-[2px] border border-border bg-white p-6 text-left sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] text-body">{error}</p>
            <button
              type="button"
              onClick={loadOrders}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.7px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
            >
              Retry
            </button>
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
            {orders.map((order) => {
              const displayId = order.orderId || order._id;
              const status = order.orderStatus || order.status || 'pending';
              const isFetchingDetail = detailLoadingId === displayId;

              return (
                <article
                  key={order._id || displayId}
                  className="rounded-[2px] border border-border bg-white text-left overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-5 py-3.5 text-[13px]">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                      <div>
                        <span className="text-[11px] uppercase tracking-[0.6px] text-muted block">
                          Order ID
                        </span>
                        <span className="font-bold text-navy">{displayId}</span>
                      </div>
                      <div>
                        <span className="text-[11px] uppercase tracking-[0.6px] text-muted block">
                          Date
                        </span>
                        <span className="text-body">
                          {formatOrderDate(order.createdAt || order.date)}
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

                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center rounded-[2px] border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.6px] ${getStatusBadgeClass(
                          status
                        )}`}
                      >
                        {formatOrderStatus(status)}
                      </span>

                      <button
                        type="button"
                        disabled={Boolean(detailLoadingId)}
                        onClick={() => handleViewDetails(order)}
                        className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-navy bg-white px-3 text-[11px] font-medium text-navy hover:bg-navy hover:text-white transition-colors duration-150 cursor-pointer disabled:opacity-60"
                      >
                        <FontAwesomeIcon
                          icon={isFetchingDetail ? faSpinner : faEye}
                          className={`h-3 w-3 ${isFetchingDetail ? 'animate-spin' : ''}`}
                        />
                        <span>View Details</span>
                      </button>

                      {['pending', 'confirmed', 'processing'].includes(
                        String(status).toLowerCase()
                      ) && (
                        <button
                          type="button"
                          onClick={() => openActionModal(order, 'cancel')}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#b91c1c]/40 bg-[#fef2f2] px-3 text-[11px] font-medium text-[#b91c1c] hover:bg-[#fee2e2] transition-colors duration-150 cursor-pointer"
                        >
                          <FontAwesomeIcon icon={faBan} className="h-3 w-3" />
                          <span>Cancel Order</span>
                        </button>
                      )}

                      {String(status).toLowerCase() === 'delivered' &&
                        isWithinReturnWindow(order) && (
                          <>
                            <button
                              type="button"
                              onClick={() => openActionModal(order, 'return')}
                              className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#8C6239]/50 bg-[#FAF6EE] px-3 text-[11px] font-medium text-[#8C6239] hover:border-[#8C6239] transition-colors duration-150 cursor-pointer"
                            >
                              <FontAwesomeIcon icon={faRotateLeft} className="h-3 w-3" />
                              <span>Return</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openActionModal(order, 'exchange')}
                              className="inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-navy/30 bg-white px-3 text-[11px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
                            >
                              <FontAwesomeIcon icon={faArrowsRotate} className="h-3 w-3" />
                              <span>Exchange</span>
                            </button>
                          </>
                        )}
                    </div>
                  </div>

                  <div className="divide-y divide-border px-5 py-2">
                    {order.items?.map((item, idx) => {
                      const productHref = item.slug
                        ? `/product-details/${item.slug}`
                        : '/products';
                      return (
                        <div
                          key={item.product || item.key || idx}
                          className="flex items-center gap-4 py-3"
                        >
                          <Link
                            href={productHref}
                            className="block h-14 w-16 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            <img
                              src={imageUrl('', item.image) || PLACEHOLDER_IMAGE}
                              alt={item.name}
                              onError={(e) => {
                                e.currentTarget.src = PLACEHOLDER_IMAGE;
                              }}
                              className="h-full w-full object-cover"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link
                              href={productHref}
                              className="text-[14px] font-medium text-navy hover:underline block truncate cursor-pointer"
                            >
                              {item.name}
                            </Link>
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

                  <OrderTrackingTimeline
                    orderStatus={status}
                    statusHistory={order.statusHistory}
                  />
                </article>
              );
            })}
          </div>
        )}
      </Container>

      {/* Single Order Details Modal */}
      {detailOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Order details"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2947]/50 p-4"
          onClick={() => setDetailOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[680px] overflow-y-auto rounded-[2px] border border-border bg-white p-5 md:p-6 text-left space-y-5 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[1px] text-[#8C6239]">
                  Order Details
                </p>
                <h2 className="font-serif text-[20px] font-bold text-navy">
                  {detailOrder.orderId || detailOrder._id}
                </h2>
                <p className="text-[12px] text-muted">
                  Placed on {formatOrderDate(detailOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                aria-label="Close order details"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border text-navy hover:border-navy cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 text-[12px] rounded-[2px] bg-surface p-3.5 border border-border">
              <div>
                <span className="text-muted block">Order Status</span>
                <span className="font-bold text-navy">
                  {formatOrderStatus(detailOrder.orderStatus)}
                </span>
              </div>
              <div>
                <span className="text-muted block">Payment Method</span>
                <span className="font-bold text-navy">
                  {formatPaymentMethod(detailOrder.paymentMethod)}
                </span>
              </div>
              <div>
                <span className="text-muted block">Payment Status</span>
                <span className="font-bold text-navy">
                  {formatOrderStatus(detailOrder.paymentStatus)}
                </span>
              </div>
            </div>

            <div className="rounded-[2px] border border-border overflow-hidden">
              <OrderTrackingTimeline
                orderStatus={detailOrder.orderStatus}
                statusHistory={detailOrder.statusHistory}
              />
            </div>

            <div className="divide-y divide-border">
              {detailOrder.items?.map((item, idx) => {
                const productHref = item.slug
                  ? `/product-details/${item.slug}`
                  : '/products';
                return (
                  <div key={item.product || idx} className="flex items-center gap-3 py-3">
                    <Link
                      href={productHref}
                      className="block h-14 w-16 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      <img
                        src={imageUrl('', item.image) || PLACEHOLDER_IMAGE}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = PLACEHOLDER_IMAGE;
                        }}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={productHref}
                        className="text-[13px] font-medium text-navy hover:underline truncate block cursor-pointer"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[12px] text-muted">
                        {formatPrice(item.price)} × {item.quantity}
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-border pt-4 text-[12px]">
              <div className="space-y-1 text-body">
                <p className="font-bold text-navy uppercase tracking-[0.5px]">
                  Billing Address
                </p>
                <p className="font-medium text-navy">
                  {detailOrder.billingAddress?.fullName}
                </p>
                <p>{detailOrder.billingAddress?.address}</p>
                <p>
                  {[
                    detailOrder.billingAddress?.city,
                    detailOrder.billingAddress?.state,
                    detailOrder.billingAddress?.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p>{detailOrder.billingAddress?.country}</p>
                <p>Phone: {detailOrder.billingAddress?.phone}</p>
              </div>
              <div className="space-y-1 text-body">
                <p className="font-bold text-navy uppercase tracking-[0.5px]">
                  Shipping Address
                </p>
                <p className="font-medium text-navy">
                  {detailOrder.shippingAddress?.fullName}
                </p>
                <p>{detailOrder.shippingAddress?.address}</p>
                <p>
                  {[
                    detailOrder.shippingAddress?.city,
                    detailOrder.shippingAddress?.state,
                    detailOrder.shippingAddress?.pincode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
                <p>{detailOrder.shippingAddress?.country}</p>
                <p>Phone: {detailOrder.shippingAddress?.phone}</p>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-border pt-3 text-[13px]">
              <div className="flex justify-between text-body">
                <span>Subtotal</span>
                <span className="font-medium text-navy tabular-nums">
                  {formatPrice(detailOrder.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-body">
                <span>Shipping</span>
                <span className="font-medium text-navy tabular-nums">
                  {(detailOrder.shippingCharge ?? 0) === 0
                    ? 'Free'
                    : formatPrice(detailOrder.shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="font-serif text-[16px] font-bold text-navy">
                  Total
                </span>
                <span className="text-[17px] font-bold text-navy tabular-nums">
                  {formatPrice(detailOrder.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel / Return / Exchange Reason & Confirmation Modal */}
      {actionModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Order action confirmation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0A2947]/50 p-4"
          onClick={() => !actionSubmitting && setActionModal(null)}
        >
          <form
            onSubmit={handleActionSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-[2px] border border-border bg-white p-5 md:p-6 text-left space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[1px] text-[#8C6239]">
                  {actionModal.order.orderId || actionModal.order._id}
                </p>
                <h2 className="font-serif text-[20px] font-bold text-navy">
                  {actionModal.type === 'cancel'
                    ? 'Cancel Order'
                    : actionModal.type === 'return'
                      ? 'Request Return'
                      : 'Request Exchange'}
                </h2>
              </div>
              <button
                type="button"
                disabled={actionSubmitting}
                onClick={() => setActionModal(null)}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] border border-border text-navy hover:border-navy cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="h-4 w-4" />
              </button>
            </div>

            <p className="text-[13px] text-body leading-[1.5]">
              {actionModal.type === 'cancel'
                ? 'Are you sure you want to cancel this order? Please provide a reason below.'
                : actionModal.type === 'return'
                  ? 'Please tell us why you would like to return this order. Our team will review your request.'
                  : 'Please tell us why you would like to exchange this order. Our team will review your request.'}
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="order-action-reason"
                className="block text-[12px] font-medium text-navy"
              >
                Reason <span className="text-[#8C6239]">*</span>
              </label>
              <textarea
                id="order-action-reason"
                rows={3}
                value={actionReason}
                onChange={(e) => {
                  setActionReason(e.target.value);
                  if (actionError) setActionError('');
                }}
                placeholder="Enter your reason..."
                className="w-full rounded-[2px] border border-border bg-white p-3 text-[13px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
              />
              {actionError && (
                <p className="text-[11px] text-[#b91c1c]">{actionError}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={actionSubmitting}
                onClick={() => setActionModal(null)}
                className="inline-flex h-10 items-center justify-center rounded-[2px] border border-border bg-white px-4 text-[12px] font-medium text-navy hover:border-navy cursor-pointer disabled:opacity-50"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={actionSubmitting}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover cursor-pointer disabled:opacity-60"
              >
                {actionSubmitting && (
                  <FontAwesomeIcon icon={faSpinner} className="h-3.5 w-3.5 animate-spin" />
                )}
                <span>
                  {actionSubmitting
                    ? 'Submitting...'
                    : actionModal.type === 'cancel'
                      ? 'Confirm Cancel'
                      : 'Submit Request'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
