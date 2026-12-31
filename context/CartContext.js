'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useToast } from '@/components/ui/Toast';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { getProductPricing } from '@/lib/format';
import { getStoredOrders, placeOrder as submitOrderRequest } from '@/lib/orders';

const CART_STORAGE_KEY = 'livora_cart';
const FREE_SHIPPING_THRESHOLD = 10000;
const FLAT_SHIPPING_FEE = 499;

const CartContext = createContext(null);

function readCartFromStorage() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [hydrated, setHydrated] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [lastAddedKey, setLastAddedKey] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setItems(readCartFromStorage());
    setOrders(getStoredOrders());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === 'undefined') return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addToCart = useCallback(
    (product, { quantity = 1, baseUrl = '', colour = '', size = '' } = {}) => {
      if (!product) return;

      const isOutOfStock =
        product.in_stock === false ||
        (typeof product.stock === 'number' && product.stock <= 0);

      if (isOutOfStock) {
        showToast('This item is currently out of stock', 'info');
        return;
      }

      const productId = String(product._id || product.id || product.slug || Date.now());
      const key = `${productId}::${colour}::${size}`;
      const { displayPrice, originalPrice } = getProductPricing(product);
      const qty = Math.max(1, Number(quantity) || 1);
      const resolvedImg = product.image
        ? imageUrl(baseUrl, product.image)
        : PLACEHOLDER_IMAGE;

      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + qty,
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            productId,
            slug: product.slug || '',
            name: product.name || 'Furniture Item',
            image: resolvedImg,
            price: displayPrice,
            originalPrice,
            quantity: qty,
            colour,
            size,
          },
        ];
      });

      setLastAddedAt(Date.now());
      setLastAddedKey(key);
      showToast('Added to cart', 'success');
    },
    [showToast]
  );

  const updateQuantity = useCallback((key, nextQuantity) => {
    const qty = Number(nextQuantity);
    if (!Number.isFinite(qty) || qty < 1) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: qty } : item))
    );
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setItems((prev) => prev.filter((item) => item.key !== key));
      showToast('Removed from cart', 'info');
    },
    [showToast]
  );

  const openDrawer = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) return;
    setDrawerOpen(true);
  }, []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    if (!drawerOpen || typeof window === 'undefined') return undefined;
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawerOpen]);

  useEffect(() => {
    if (!lastAddedKey) return;
    const timer = setTimeout(() => setLastAddedKey(''), 2000);
    return () => clearTimeout(timer);
  }, [lastAddedKey, lastAddedAt]);

  const clearCart = useCallback(() => {
    setItems([]);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(CART_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  }, []);

  const placeOrder = useCallback(
    async (orderPayload) => {
      const result = await submitOrderRequest(orderPayload);
      if (result?.ok && result.order) {
        setOrders(getStoredOrders());
        clearCart();
      }
      return result;
    },
    [clearCart]
  );

  const isInCart = useCallback(
    (productOrId) => {
      const id =
        typeof productOrId === 'object' && productOrId !== null
          ? String(productOrId._id || productOrId.id || productOrId.slug || '')
          : String(productOrId || '');
      if (!id) return false;
      return items.some((item) => item.productId === id);
    },
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    [items]
  );

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
      ),
    [items]
  );

  const shipping = useMemo(() => {
    if (subtotal <= 0) return 0;
    return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  }, [subtotal]);

  const total = subtotal + shipping;

  const value = useMemo(
    () => ({
      items,
      orders,
      hydrated,
      lastAddedAt,
      lastAddedKey,
      drawerOpen,
      openDrawer,
      closeDrawer,
      itemCount,
      subtotal,
      shipping,
      total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      isInCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
    }),
    [
      items,
      orders,
      hydrated,
      lastAddedAt,
      lastAddedKey,
      drawerOpen,
      openDrawer,
      closeDrawer,
      itemCount,
      subtotal,
      shipping,
      total,
      isInCart,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      placeOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
