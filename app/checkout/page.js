'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCartShopping,
  faCreditCard,
  faLock,
  faMinus,
  faPlus,
  faSpinner,
  faTrash,
  faTruck,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/components/ui/Toast';
import { getApiErrorMessage } from '@/lib/api';
import {
  createOnlinePaymentOrder,
  fetchMyOrders,
  verifyOnlinePayment,
} from '@/lib/orders';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER_IMAGE } from '@/lib/image';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

const CHECKOUT_DRAFT_KEY = 'livora_checkout_draft';
const INITIAL_ADDRESS = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[0-9+\-\s]{10,15}$/;
const PINCODE_REGEX = /^[0-9]{4,10}$/;

function addressesMatch(a, b) {
  if (!a || !b) return true;
  const keys = Object.keys(INITIAL_ADDRESS);
  return keys.every((k) => {
    const va = String(a[k] || '').trim();
    const vb = String(b[k] || '').trim();
    return k === 'email' ? va.toLowerCase() === vb.toLowerCase() : va === vb;
  });
}

function mergeAddressSafely(prev, source, prefix, dirtyFields) {
  if (!source) return prev;
  const next = { ...prev };
  for (const key of Object.keys(INITIAL_ADDRESS)) {
    if (dirtyFields.has(`${prefix}.${key}`)) continue;
    const incoming = typeof source[key] === 'string' ? source[key].trim() : '';
    if (!incoming) continue;
    if (!prev[key] || (key === 'country' && prev[key] === 'India')) {
      next[key] = incoming;
    }
  }
  return next;
}

function loadRazorpayScript() {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function validateAddress(addr, prefix) {
  const errs = {};
  if (!addr.fullName.trim()) errs[`${prefix}.fullName`] = 'Full name is required.';
  if (!addr.email.trim()) {
    errs[`${prefix}.email`] = 'Email is required.';
  } else if (!EMAIL_REGEX.test(addr.email.trim())) {
    errs[`${prefix}.email`] = 'Enter a valid email address.';
  }
  if (!addr.phone.trim()) {
    errs[`${prefix}.phone`] = 'Phone number is required.';
  } else if (!PHONE_REGEX.test(addr.phone.trim())) {
    errs[`${prefix}.phone`] = 'Enter a valid phone number.';
  }
  if (!addr.address.trim()) errs[`${prefix}.address`] = 'Address is required.';
  if (!addr.city.trim()) errs[`${prefix}.city`] = 'City is required.';
  if (!addr.state.trim()) errs[`${prefix}.state`] = 'State is required.';
  if (!addr.pincode.trim()) {
    errs[`${prefix}.pincode`] = 'Pincode is required.';
  } else if (!PINCODE_REGEX.test(addr.pincode.trim())) {
    errs[`${prefix}.pincode`] = 'Enter a valid pincode.';
  }
  if (!addr.country.trim()) errs[`${prefix}.country`] = 'Country is required.';
  return errs;
}

function AddressFields({ prefix, values, errors, onChange }) {
  const inputClass = (field) =>
    `h-10 w-full rounded-[2px] border bg-white px-3 text-[13px] text-navy placeholder:text-muted focus:outline-none transition-colors duration-150 ${
      errors[`${prefix}.${field}`]
        ? 'border-[#b91c1c]'
        : 'border-border focus:border-navy'
    }`;

  const renderField = (field, label, placeholder, type = 'text') => (
    <div className="space-y-1">
      <label
        htmlFor={`${prefix}-${field}`}
        className="block text-[12px] font-medium text-navy"
      >
        {label} <span className="text-[#8C6239]">*</span>
      </label>
      <input
        id={`${prefix}-${field}`}
        type={type}
        value={values[field]}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={placeholder}
        className={inputClass(field)}
      />
      {errors[`${prefix}.${field}`] && (
        <p className="text-[11px] text-[#b91c1c]">
          {errors[`${prefix}.${field}`]}
        </p>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {renderField('fullName', 'Full Name', 'Enter your full name')}
      {renderField('email', 'Email Address', 'you@example.com', 'email')}
      {renderField('phone', 'Phone Number', '9876543210', 'tel')}
      {renderField('country', 'Country', 'India')}
      <div className="sm:col-span-2">
        {renderField('address', 'Street Address', 'House no., street, locality')}
      </div>
      {renderField('city', 'City', 'City')}
      {renderField('state', 'State', 'State')}
      {renderField('pincode', 'Pincode', '6-digit pincode')}
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const {
    items,
    hydrated,
    subtotal,
    shipping,
    total,
    hasStockIssue,
    placeOrder,
    clearCart,
    updateQuantity,
    removeFromCart,
    refreshCartStock,
  } = useCart();
  const { showToast } = useToast();

  const [billing, setBilling] = useState(INITIAL_ADDRESS);
  const [shippingAddr, setShippingAddr] = useState(INITIAL_ADDRESS);
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dirtyFieldsRef = useRef(new Set());
  const sameAsBillingDirtyRef = useRef(false);
  const prefillStartedRef = useRef(false);
  const draftRestoredRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || draftRestoredRef.current) return;
    draftRestoredRef.current = true;
    try {
      const raw = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (draft?.billing) {
        for (const [k, v] of Object.entries(draft.billing)) {
          if (typeof v === 'string' && v.trim() && !(k === 'country' && v === 'India')) {
            dirtyFieldsRef.current.add(`billing.${k}`);
          }
        }
        setBilling((prev) => ({ ...prev, ...draft.billing }));
      }
      if (draft?.shippingAddr) {
        for (const [k, v] of Object.entries(draft.shippingAddr)) {
          if (typeof v === 'string' && v.trim() && !(k === 'country' && v === 'India')) {
            dirtyFieldsRef.current.add(`shipping.${k}`);
          }
        }
        setShippingAddr((prev) => ({ ...prev, ...draft.shippingAddr }));
      }
      if (typeof draft?.sameAsBilling === 'boolean') {
        sameAsBillingDirtyRef.current = true;
        setSameAsBilling(draft.sameAsBilling);
      }
    } catch {
      // Ignore draft parse errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !draftRestoredRef.current) return;
    if (dirtyFieldsRef.current.size === 0 && !sameAsBillingDirtyRef.current) return;
    try {
      sessionStorage.setItem(
        CHECKOUT_DRAFT_KEY,
        JSON.stringify({ billing, shippingAddr, sameAsBilling })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [billing, shippingAddr, sameAsBilling]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login?redirect=/checkout');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (hydrated && isAuthenticated && items.length > 0) {
      refreshCartStock();
    }
  }, [hydrated, isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (authLoading || !isAuthenticated || prefillStartedRef.current) return;
    prefillStartedRef.current = true;
    let active = true;

    const prefillFromLatestOrderOrProfile = async () => {
      // 1. Always pre-fill name, email, and phone from the logged-in user's profile
      if (user) {
        const profileContact = {
          fullName: user.name || '',
          email: user.email || '',
          phone: user.phone || user.mobile || '',
        };
        setBilling((prev) =>
          mergeAddressSafely(
            prev,
            profileContact,
            'billing',
            dirtyFieldsRef.current
          )
        );
      }

      // 2. Pre-fill full addresses from the user's latest order
      try {
        const orders = await fetchMyOrders();
        if (!active) return;

        const latest = orders[0];
        if (latest && (latest.billingAddress || latest.shippingAddress)) {
          if (latest.billingAddress) {
            setBilling((prev) =>
              mergeAddressSafely(
                prev,
                latest.billingAddress,
                'billing',
                dirtyFieldsRef.current
              )
            );
          }
          if (latest.shippingAddress) {
            setShippingAddr((prev) =>
              mergeAddressSafely(
                prev,
                latest.shippingAddress,
                'shipping',
                dirtyFieldsRef.current
              )
            );
          }
          if (
            !sameAsBillingDirtyRef.current &&
            latest.billingAddress &&
            latest.shippingAddress
          ) {
            setSameAsBilling(
              addressesMatch(latest.billingAddress, latest.shippingAddress)
            );
          }
        }
      } catch {
        // Keep profile contact values if orders fetch fails
      }
    };

    prefillFromLatestOrderOrProfile();
    return () => {
      active = false;
    };
  }, [authLoading, isAuthenticated, user]);

  const handleBillingChange = (field, value) => {
    dirtyFieldsRef.current.add(`billing.${field}`);
    setBilling((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[`billing.${field}`]) return prev;
      const next = { ...prev };
      delete next[`billing.${field}`];
      return next;
    });
  };

  const handleShippingChange = (field, value) => {
    dirtyFieldsRef.current.add(`shipping.${field}`);
    setShippingAddr((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[`shipping.${field}`]) return prev;
      const next = { ...prev };
      delete next[`shipping.${field}`];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0 || submitting || hasStockIssue) return;
    setServerError('');

    const billingErrors = validateAddress(billing, 'billing');
    const shippingErrors = sameAsBilling
      ? {}
      : validateAddress(shippingAddr, 'shipping');
    const allErrors = { ...billingErrors, ...shippingErrors };

    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setSubmitting(true);
    const resolvedShipping = sameAsBilling ? billing : shippingAddr;

    try {
      if (paymentMethod === 'online') {
        const paymentData = await createOnlinePaymentOrder({
          billingAddress: billing,
          shippingAddress: resolvedShipping,
          items,
        });

        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded || !window.Razorpay) {
          throw new Error(
            'Unable to load Razorpay Checkout. Please check your connection and try again.'
          );
        }

        const rzp = new window.Razorpay({
          key: paymentData.keyId,
          amount: paymentData.amount,
          currency: paymentData.currency || 'INR',
          name: 'Livora',
          description: `Order ${paymentData.orderId}`,
          order_id: paymentData.razorpayOrderId,
          prefill: {
            name: billing.fullName,
            email: billing.email,
            contact: billing.phone,
          },
          theme: { color: '#0A2947' },
          modal: {
            ondismiss: () => {
              setServerError(
                'Payment was cancelled. Your cart items are still saved.'
              );
              showToast('Payment cancelled', 'info');
              setSubmitting(false);
            },
          },
          handler: async (rzpResponse) => {
            try {
              const verified = await verifyOnlinePayment({
                orderId: paymentData.orderId,
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              });
              const createdId = verified?.order?.orderId || verified?.order?._id;
              if (verified?.ok && createdId) {
                try {
                  sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
                } catch {
                  // Ignore
                }
                clearCart();
                router.push(
                  `/thank-you?orderId=${encodeURIComponent(createdId)}`
                );
              }
            } catch (verifyErr) {
              const msg = getApiErrorMessage(
                verifyErr,
                'Payment verification failed. Please contact support if amount was deducted.'
              );
              setServerError(msg);
              showToast(msg, 'error');
              setSubmitting(false);
            }
          },
        });

        rzp.on('payment.failed', (failEvent) => {
          const msg =
            failEvent?.error?.description ||
            'Payment failed. Your cart items are still saved.';
          setServerError(msg);
          showToast(msg, 'error');
          setSubmitting(false);
        });

        rzp.open();
        return;
      }

      const result = await placeOrder({
        billingAddress: billing,
        shippingAddress: resolvedShipping,
        paymentMethod: 'cod',
        items,
      });

      const createdId = result?.order?.orderId || result?.order?._id;
      if (result?.ok && createdId) {
        try {
          sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
        } catch {
          // Ignore
        }
        router.push(`/thank-you?orderId=${encodeURIComponent(createdId)}`);
      }
    } catch (error) {
      const msg = getApiErrorMessage(
        error,
        'Unable to place order. Please try again.'
      );
      setServerError(msg);
      showToast(msg, 'error');
      setSubmitting(false);
    }
  };

  if (authLoading || !isAuthenticated) {
    return (
      <section className="livora-outer bg-[#FAF6EE]/50 py-10 md:py-14">
        <Container className="space-y-6">
          <Skeleton className="h-8 w-44" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Skeleton className="lg:col-span-7 h-80 w-full rounded-[2px]" />
            <Skeleton className="lg:col-span-5 h-64 w-full rounded-[2px]" />
          </div>
        </Container>
      </section>
    );
  }

  if (hydrated && items.length === 0) {
    return (
      <section className="livora-outer bg-[#FAF6EE]/50 py-12 md:py-16">
        <Container className="space-y-6">
          <Breadcrumb
            items={[
              { label: 'Cart', href: '/cart' },
              { label: 'Checkout' },
            ]}
          />
          <div className="mx-auto max-w-[500px] rounded-[2px] border border-border bg-white px-6 py-12 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF6EE] border border-border text-navy">
              <FontAwesomeIcon icon={faCartShopping} className="h-5 w-5" />
            </div>
            <h1 className="font-serif text-[22px] font-bold text-navy">
              Your cart is empty
            </h1>
            <p className="text-[13px] text-body">
              Add furniture items to your cart before proceeding to checkout.
            </p>
            <Link
              href="/products"
              className="inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-6 text-[12px] font-medium uppercase tracking-[0.6px] text-white hover:bg-navy-hover transition-colors duration-150"
            >
              Continue Shopping
            </Link>
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="livora-outer bg-[#FAF6EE]/50 py-10 md:py-14">
      <Container className="space-y-8">
        <div className="space-y-2 border-b border-border pb-5">
          <Breadcrumb
            items={[
              { label: 'Cart', href: '/cart' },
              { label: 'Checkout' },
            ]}
          />
          <h1 className="font-serif text-[28px] md:text-[34px] font-bold text-navy">
            Checkout
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
        >
          {/* Forms */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-5">
              <h2 className="font-serif text-[19px] font-bold text-navy border-b border-border pb-3">
                Billing Address
              </h2>
              <AddressFields
                prefix="billing"
                values={billing}
                errors={errors}
                onChange={handleBillingChange}
              />
            </div>

            <div className="rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <h2 className="font-serif text-[19px] font-bold text-navy">
                  Shipping Address
                </h2>
                <label className="inline-flex items-center gap-2 text-[13px] text-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameAsBilling}
                    onChange={(e) => {
                      sameAsBillingDirtyRef.current = true;
                      setSameAsBilling(e.target.checked);
                    }}
                    className="h-4 w-4 accent-[#0A2947] cursor-pointer"
                  />
                  <span>Same as billing address</span>
                </label>
              </div>

              {sameAsBilling ? (
                <p className="text-[13px] text-body">
                  Your order will be shipped to the billing address entered above.
                </p>
              ) : (
                <AddressFields
                  prefix="shipping"
                  values={shippingAddr}
                  errors={errors}
                  onChange={handleShippingChange}
                />
              )}
            </div>

            <div className="rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-4">
              <h2 className="font-serif text-[19px] font-bold text-navy border-b border-border pb-3">
                Payment Method
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex items-start gap-3 rounded-[2px] border p-4 cursor-pointer transition-colors duration-150 ${
                    paymentMethod === 'cod'
                      ? 'border-navy bg-[#FAF6EE]/60'
                      : 'border-border bg-white hover:border-navy'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                    className="mt-1 accent-[#0A2947] cursor-pointer"
                  />
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-2 text-[13px] font-bold text-navy">
                      <FontAwesomeIcon icon={faTruck} className="h-3.5 w-3.5 text-[#8C6239]" />
                      Cash on Delivery
                    </span>
                    <span className="block text-[12px] text-muted">
                      Pay when your furniture arrives.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 rounded-[2px] border p-4 cursor-pointer transition-colors duration-150 ${
                    paymentMethod === 'online'
                      ? 'border-navy bg-[#FAF6EE]/60'
                      : 'border-border bg-white hover:border-navy'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="online"
                    checked={paymentMethod === 'online'}
                    onChange={() => setPaymentMethod('online')}
                    className="mt-1 accent-[#0A2947] cursor-pointer"
                  />
                  <div className="space-y-0.5">
                    <span className="flex items-center gap-2 text-[13px] font-bold text-navy">
                      <FontAwesomeIcon icon={faCreditCard} className="h-3.5 w-3.5 text-[#8C6239]" />
                      Online Payment
                    </span>
                    <span className="block text-[12px] text-muted">
                      UPI, Cards, or NetBanking via Razorpay.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5 rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-5 text-left lg:sticky lg:top-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-serif text-[19px] font-bold text-navy">
                Order Summary
              </h2>
              <Link
                href="/cart"
                className="text-[12px] font-medium text-navy hover:underline cursor-pointer"
              >
                Edit Cart
              </Link>
            </div>

            <div className="divide-y divide-border max-h-[360px] overflow-y-auto pr-1">
              {items.map((item) => {
                const productHref = item.slug
                  ? `/product-details/${item.slug}`
                  : '/products';
                const maxStock =
                  typeof item.stock === 'number' && Number.isFinite(item.stock)
                    ? item.stock
                    : null;

                return (
                  <div key={item.key} className="flex items-start gap-3 py-3 first:pt-0">
                    <Link
                      href={productHref}
                      className="block h-14 w-16 shrink-0 overflow-hidden rounded-[2px] border border-border bg-surface hover:opacity-90 transition-opacity cursor-pointer"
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

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={productHref}
                            className="text-[13px] font-medium text-navy hover:underline truncate block cursor-pointer"
                          >
                            {item.name}
                          </Link>
                          {(item.colour || item.size) && (
                            <p className="text-[11px] text-muted truncate">
                              {[item.colour, item.size].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] text-muted hover:bg-surface hover:text-navy transition-colors cursor-pointer"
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
                            className="inline-flex h-full w-7 items-center justify-center text-navy hover:bg-surface transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <FontAwesomeIcon icon={faMinus} className="h-2.5 w-2.5" />
                          </button>
                          <span className="w-7 text-center text-[12px] font-medium text-navy tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              maxStock !== null && item.quantity >= maxStock
                            }
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label={`Increase quantity of ${item.name}`}
                            className="inline-flex h-full w-7 items-center justify-center text-navy hover:bg-surface transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <FontAwesomeIcon icon={faPlus} className="h-2.5 w-2.5" />
                          </button>
                        </div>

                        <p className="text-[13px] font-bold text-navy tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>

                      {maxStock !== null && maxStock <= 0 ? (
                        <p className="text-[11px] font-semibold text-[#b91c1c]">
                          Out of Stock — remove to continue
                        </p>
                      ) : maxStock !== null && item.quantity > maxStock ? (
                        <p className="text-[11px] font-semibold text-[#b91c1c]">
                          Only {maxStock} available
                        </p>
                      ) : maxStock !== null && item.quantity === maxStock ? (
                        <p className="text-[11px] font-medium text-[#8C6239]">
                          Only {maxStock} available
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-[13px]">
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
              <div className="flex items-center justify-between border-t border-border pt-3">
                <span className="font-serif text-[16px] font-bold text-navy">
                  Total
                </span>
                <span className="text-[18px] font-bold text-navy tabular-nums">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {hasStockIssue && (
              <div
                role="alert"
                className="rounded-[2px] border border-[#b91c1c]/30 bg-[#fef2f2] px-3.5 py-2.5 text-[12px] text-[#b91c1c] space-y-1"
              >
                <p>
                  Stock changed for one or more items in your cart. Please update quantities or remove out-of-stock items before placing your order.
                </p>
                <Link href="/cart" className="inline-block font-bold underline">
                  Go back to Cart
                </Link>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="rounded-[2px] border border-[#b91c1c]/30 bg-[#fef2f2] px-3.5 py-2.5 text-[12px] text-[#b91c1c]"
              >
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || hasStockIssue}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.7px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FontAwesomeIcon
                icon={submitting ? faSpinner : faLock}
                className={`h-3.5 w-3.5 ${submitting ? 'animate-spin' : ''}`}
              />
              <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
            </button>
          </aside>
        </form>
      </Container>
    </section>
  );
}
