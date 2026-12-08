'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api, { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const router = useRouter();
  const { token } = useAuth();
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [baseUrl, setBaseUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [togglingIds, setTogglingIds] = useState([]);

  const fetchWishlist = useCallback(
    async ({ silent = false } = {}) => {
      if (!token) {
        setItems([]);
        setBaseUrl('');
        setError('');
        setLoading(false);
        return;
      }

      if (!silent) {
        setLoading(true);
      }
      setError('');

      try {
        const { data } = await api.get('/wishlist');
        if (data?._status) {
          setItems(Array.isArray(data._data) ? data._data : []);
          setBaseUrl(data._baseUrl || '');
        } else {
          setError(data?._message || 'Unable to fetch wishlist.');
        }
      } catch (err) {
        if (err?.response?.status !== 401) {
          setError(getApiErrorMessage(err, 'Unable to fetch wishlist.'));
        }
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [token]
  );

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (productId) => items.some((item) => String(item._id) === String(productId)),
    [items]
  );

  const toggleWishlist = useCallback(
    async (productOrId) => {
      const isObj = typeof productOrId === 'object' && productOrId !== null;
      const productId = isObj ? productOrId._id : productOrId;

      if (!productId) return null;

      if (!token) {
        showToast('Please login to save products to your wishlist', 'info');
        const currentPath =
          typeof window !== 'undefined'
            ? `${window.location.pathname}${window.location.search}`
            : '';
        if (currentPath && !currentPath.startsWith('/login')) {
          router.push(`/login-register?redirect=${encodeURIComponent(currentPath)}`);
        } else {
          router.push('/login-register');
        }
        return null;
      }

      const idStr = String(productId);
      const previousItems = items;
      const wasInWishlist = previousItems.some((item) => String(item._id) === idStr);

      // Optimistic update
      if (wasInWishlist) {
        setItems((prev) => prev.filter((item) => String(item._id) !== idStr));
      } else {
        const optimisticItem = isObj
          ? {
              _id: productOrId._id,
              name: productOrId.name || '',
              slug: productOrId.slug || '',
              image: productOrId.image || '',
              actual_price: productOrId.actual_price || 0,
              sale_price: productOrId.sale_price || 0,
              discount_percent: productOrId.discount_percent || 0,
              in_stock:
                productOrId.in_stock !== undefined
                  ? productOrId.in_stock
                  : Number(productOrId.stock ?? 1) > 0,
            }
          : { _id: productId };
        setItems((prev) => [optimisticItem, ...prev]);
      }

      setTogglingIds((prev) => [...prev, idStr]);

      try {
        const { data } = await api.post('/wishlist/toggle', {
          product_id: productId,
        });

        if (data?._status) {
          const added = Boolean(data?._data?.in_wishlist);
          showToast(
            added ? 'Added to your wishlist' : 'Removed from your wishlist',
            'success'
          );
          if (added) {
            fetchWishlist({ silent: true });
          }
          return added;
        }

        // Non-success _status: rollback
        setItems(previousItems);
        showToast(data?._message || 'Could not update wishlist', 'error');
        return null;
      } catch (err) {
        // Rollback optimistic update on failure
        setItems(previousItems);
        showToast(getApiErrorMessage(err, 'Could not update wishlist'), 'error');
        return null;
      } finally {
        setTogglingIds((prev) => prev.filter((id) => id !== idStr));
      }
    },
    [token, items, router, showToast, fetchWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        baseUrl,
        loading,
        error,
        count: items.length,
        togglingIds,
        isInWishlist,
        toggleWishlist,
        refreshWishlist: () => fetchWishlist(),
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
