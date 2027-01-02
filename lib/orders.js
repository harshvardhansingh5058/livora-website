import api from '@/lib/api';

export const LAST_ORDER_STORAGE_KEY = 'livora_last_order';

export function formatPaymentMethod(method) {
  if (!method) return 'Cash on Delivery';
  const normalized = String(method).trim().toLowerCase();
  if (normalized === 'cod') return 'Cash on Delivery';
  if (normalized === 'online') return 'Online Payment';
  return method;
}

export function formatOrderStatus(status) {
  if (!status) return 'Pending';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getLastSavedOrder() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LAST_ORDER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Single order-submission function calling POST /api/website/orders.
 */
export async function placeOrder(orderPayload) {
  const payload = {
    items: Array.isArray(orderPayload?.items)
      ? orderPayload.items.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity) || 1,
          colour: item.colour || '',
          size: item.size || '',
        }))
      : [],
    billingAddress: orderPayload?.billingAddress,
    shippingAddress: orderPayload?.shippingAddress,
    paymentMethod: 'cod',
  };

  const { data } = await api.post('/orders', payload);

  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Unable to place order');
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(data._data));
    } catch {
      // Ignore storage quota errors
    }
  }

  return { ok: true, order: data._data, message: data._message };
}

export async function fetchMyOrders() {
  const { data } = await api.get('/orders');
  if (!data?._status) {
    throw new Error(data?._message || 'Unable to load orders');
  }
  return Array.isArray(data._data) ? data._data : [];
}

export async function fetchSingleOrder(id) {
  const { data } = await api.get(`/orders/${encodeURIComponent(id)}`);
  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Order not found');
  }
  return data._data;
}

export async function createOnlinePaymentOrder(orderPayload) {
  const payload = {
    items: Array.isArray(orderPayload?.items)
      ? orderPayload.items.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity) || 1,
          colour: item.colour || '',
          size: item.size || '',
        }))
      : [],
    billingAddress: orderPayload?.billingAddress,
    shippingAddress: orderPayload?.shippingAddress,
  };

  const { data } = await api.post('/payment/create-order', payload);
  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Unable to initiate online payment');
  }
  return data._data;
}

export async function verifyOnlinePayment(verifyPayload) {
  const { data } = await api.post('/payment/verify', verifyPayload);
  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Payment verification failed');
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(data._data));
    } catch {
      // Ignore storage quota errors
    }
  }

  return { ok: true, order: data._data, message: data._message };
}

export async function cancelMyOrder(id, reason) {
  const { data } = await api.put(`/orders/${encodeURIComponent(id)}/cancel`, {
    reason,
  });
  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Unable to cancel order');
  }
  return { order: data._data, message: data._message };
}

export async function requestOrderReturn(id, reason) {
  const { data } = await api.put(`/orders/${encodeURIComponent(id)}/return`, {
    reason,
  });
  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Unable to submit return request');
  }
  return { order: data._data, message: data._message };
}

export async function requestOrderExchange(id, reason) {
  const { data } = await api.put(`/orders/${encodeURIComponent(id)}/exchange`, {
    reason,
  });
  if (!data?._status || !data?._data) {
    throw new Error(data?._message || 'Unable to submit exchange request');
  }
  return { order: data._data, message: data._message };
}
