'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCartShopping,
  faCreditCard,
  faLock,
  faTruck,
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/format';
import { PLACEHOLDER_IMAGE } from '@/lib/image';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import { Skeleton } from '@/components/ui/Skeleton';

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
  const { items, hydrated, subtotal, shipping, total, placeOrder } = useCart();

  const [billing, setBilling] = useState(INITIAL_ADDRESS);
  const [shippingAddr, setShippingAddr] = useState(INITIAL_ADDRESS);
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace('/login?redirect=/checkout');
    }
  }, [authLoading, isAuthenticated, router]);

  useEffect(() => {
    if (!user) return;
    setBilling((prev) => ({
      ...prev,
      fullName: prev.fullName || user.name || '',
      email: prev.email || user.email || '',
      phone: prev.phone || user.phone || user.mobile || '',
    }));
  }, [user]);

  const handleBillingChange = (field, value) => {
    setBilling((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[`billing.${field}`]) return prev;
      const next = { ...prev };
      delete next[`billing.${field}`];
      return next;
    });
  };

  const handleShippingChange = (field, value) => {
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
    if (items.length === 0 || submitting) return;

    const billingErrors = validateAddress(billing, 'billing');
    const shippingErrors = sameAsBilling
      ? {}
      : validateAddress(shippingAddr, 'shipping');
    const allErrors = { ...billingErrors, ...shippingErrors };

    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await placeOrder({
        billingAddress: billing,
        shippingAddress: sameAsBilling ? billing : shippingAddr,
        paymentMethod,
        items,
        subtotal,
        shipping,
        total,
      });

      if (result?.ok && result.order?.id) {
        router.push(`/thank-you?orderId=${encodeURIComponent(result.order.id)}`);
      }
    } finally {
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
                    onChange={(e) => setSameAsBilling(e.target.checked)}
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
                      UPI, Cards, or NetBanking (preview).
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5 rounded-[2px] border border-border bg-white p-5 md:p-6 space-y-5 text-left lg:sticky lg:top-6">
            <h2 className="font-serif text-[19px] font-bold text-navy border-b border-border pb-3">
              Order Summary
            </h2>

            <div className="divide-y divide-border max-h-[320px] overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-3 py-3 first:pt-0">
                  <img
                    src={item.image || PLACEHOLDER_IMAGE}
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

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.7px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer disabled:opacity-60"
            >
              <FontAwesomeIcon icon={faLock} className="h-3.5 w-3.5" />
              <span>{submitting ? 'Placing Order...' : 'Place Order'}</span>
            </button>
          </aside>
        </form>
      </Container>
    </section>
  );
}
