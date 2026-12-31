export const ORDERS_STORAGE_KEY = 'livora_orders';
export const LAST_ORDER_STORAGE_KEY = 'livora_last_order';

export const DUMMY_ORDERS = [
  {
    id: 'LIV-2026-1042',
    date: '2026-12-22T11:30:00.000Z',
    status: 'Delivered',
    paymentMethod: 'Online Payment',
    subtotal: 34999,
    shipping: 0,
    total: 34999,
    billingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      phone: '9876543210',
      address: '42 Indiranagar 100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      country: 'India',
    },
    shippingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      phone: '9876543210',
      address: '42 Indiranagar 100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      country: 'India',
    },
    items: [
      {
        key: 'demo-sofa-1',
        productId: 'demo-sofa-1',
        slug: '',
        name: 'Sheesham Wood 3-Seater Sofa',
        image: '/images/placeholder-furniture.svg',
        price: 34999,
        quantity: 1,
        colour: 'Natural Teak',
        size: '',
      },
    ],
  },
  {
    id: 'LIV-2026-1087',
    date: '2026-12-27T16:15:00.000Z',
    status: 'Shipped',
    paymentMethod: 'Cash on Delivery',
    subtotal: 12498,
    shipping: 0,
    total: 12498,
    billingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      phone: '9876543210',
      address: '42 Indiranagar 100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      country: 'India',
    },
    shippingAddress: {
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      phone: '9876543210',
      address: '42 Indiranagar 100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      country: 'India',
    },
    items: [
      {
        key: 'demo-chair-1',
        productId: 'demo-chair-1',
        slug: '',
        name: 'Cane & Oak Accent Chair',
        image: '/images/placeholder-furniture.svg',
        price: 8999,
        quantity: 1,
        colour: 'Warm Walnut',
        size: '',
      },
      {
        key: 'demo-lamp-1',
        productId: 'demo-lamp-1',
        slug: '',
        name: 'Brass & Linen Table Lamp',
        image: '/images/placeholder-furniture.svg',
        price: 3499,
        quantity: 1,
        colour: 'Cream',
        size: '',
      },
    ],
  },
];

export function getStoredOrders() {
  if (typeof window === 'undefined') return DUMMY_ORDERS;
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(DUMMY_ORDERS));
      return DUMMY_ORDERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DUMMY_ORDERS;
  } catch {
    return DUMMY_ORDERS;
  }
}

export function getOrderById(orderId) {
  if (typeof window === 'undefined') return null;
  const orders = getStoredOrders();
  if (orderId) {
    const found = orders.find((o) => o.id === orderId);
    if (found) return found;
  }
  try {
    const rawLast = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
    return rawLast ? JSON.parse(rawLast) : orders[0] || null;
  } catch {
    return orders[0] || null;
  }
}

/**
 * Single order-submission function.
 * Replace the localStorage persistence below with a backend API call
 * (e.g. `await api.post('/orders', orderPayload)`) when ready.
 */
export async function placeOrder(orderPayload) {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newOrder = {
    id: `LIV-${new Date().getFullYear()}-${randomSuffix}`,
    date: new Date().toISOString(),
    status: 'Processing',
    paymentMethod:
      orderPayload.paymentMethod === 'online'
        ? 'Online Payment'
        : 'Cash on Delivery',
    subtotal: Number(orderPayload.subtotal) || 0,
    shipping: Number(orderPayload.shipping) || 0,
    total: Number(orderPayload.total) || 0,
    billingAddress: orderPayload.billingAddress,
    shippingAddress: orderPayload.shippingAddress,
    items: Array.isArray(orderPayload.items) ? orderPayload.items : [],
  };

  if (typeof window !== 'undefined') {
    const existing = getStoredOrders();
    const updated = [newOrder, ...existing];
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
    localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(newOrder));
  }

  return { ok: true, order: newOrder };
}
