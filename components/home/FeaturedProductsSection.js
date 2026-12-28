'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api, { getApiErrorMessage } from '@/lib/api';
import Container from '@/components/ui/Container';
import ProductCard from '@/components/product/ProductCard';
import { Skeleton } from '@/components/ui/Skeleton';

function FeaturedSkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-[2px] border border-[#D8CEBE] bg-white p-3 space-y-3"
        >
          <Skeleton className="aspect-[4/3] w-full" />
          <Skeleton className="mx-auto h-3 w-1/3" />
          <Skeleton className="mx-auto h-4 w-3/4" />
          <Skeleton className="mx-auto h-4 w-1/2" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  );
}

export default function FeaturedProductsSection({ onQuickView }) {
  const [products, setProducts] = useState([]);
  const [baseUrl, setBaseUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchFeatured = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/products', {
        params: { is_featured: true, limit: 8 },
        timeout: 65000,
      });
      if (data?._status) {
        const list = Array.isArray(data._data) ? data._data : [];
        setProducts(list.slice(0, 8));
        setBaseUrl(data._baseUrl || '');
      } else {
        setError(data?._message || 'Could not load featured products.');
      }
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to load featured products right now.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeatured();
  }, [fetchFeatured]);

  if (!loading && !error && products.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Featured products"
      className="livora-outer border-b border-[#D8CEBE] bg-[#FAF6EE] py-14 md:py-24"
    >
      <Container className="space-y-9">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#D8CEBE] pb-4 text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Featured
            </p>
            <h2 className="font-serif text-[28px] md:text-[34px] font-bold text-[#0A2947] leading-[1.15]">
              Featured Products
            </h2>
          </div>

          <Link
            href="/products?is_featured=true"
            className="text-[12px] font-bold uppercase tracking-[0.8px] text-[#0A2947] border-b border-[#0A2947] pb-0.5 self-start sm:self-auto hover:opacity-75 transition-opacity duration-150"
          >
            View all &rarr;
          </Link>
        </div>

        {loading ? (
          <FeaturedSkeletonGrid />
        ) : error ? (
          <div className="flex flex-col items-start gap-3 border border-[#D8CEBE] bg-white p-6 text-left sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14px] text-[#555555]">{error}</p>
            <button
              type="button"
              onClick={fetchFeatured}
              className="inline-flex h-10 shrink-0 items-center justify-center bg-[#0A2947] px-5 text-[11px] font-bold uppercase tracking-[0.8px] text-[#FAF6EE] hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                baseUrl={baseUrl}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
