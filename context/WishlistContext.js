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
  const [togglingIds, setTogglingIds] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!token) {
      setItems([]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get('/wishlist');
      if (data?._status) {
        setItems(Array.isArray(data._data) ? data._data : []);
        setBaseUrl(data._baseUrl || '');
      }
    } catch {
      // Errors (including 401) are handled by api interceptor
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (productId) => items.some((item) => String(item._id) === String(productId)),
    [items]
  );

  const toggleWishlist = useCallback(
    async (productOrId) => {
      const productId =
        typeof productOrId === 'string' ? productOrId : productOrId?._id;

      if (!productId) return null;

      if (!token) {
        showToast('Please login to save products to your wishlist', 'info');
        router.push('/login-register');
        return null;
      }

      setTogglingIds((prev) => [...prev, String(productId)]);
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
          await fetchWishlist();
          return added;
        }
      } catch (error) {
        showToast(getApiErrorMessage(error, 'Could not update wishlist'), 'error');
      } finally {
        setTogglingIds((prev) => prev.filter((id) => id !== String(productId)));
      }
      return null;
    },
    [token, router, showToast, fetchWishlist]
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        baseUrl,
        loading,
        count: items.length,
        togglingIds,
        isInWishlist,
        toggleWishlist,
        refreshWishlist: fetchWishlist,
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
