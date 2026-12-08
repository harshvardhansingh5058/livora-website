'use client';

import { useState } from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import ProductCard from '@/components/product/ProductCard';
import EmptyState from '@/components/ui/EmptyState';

export default function ProductTabsSection({
  featured = [],
  newArrivals = [],
  onSale = [],
  productBaseUrl = '',
  onQuickView,
}) {
  const tabs = [
    {
      key: 'featured',
      label: 'Featured',
      items: featured,
      href: '/products?is_featured=true',
    },
    {
      key: 'new_arrivals',
      label: 'New Arrivals',
      items: newArrivals,
      href: '/products?is_new_arrivals=true',
    },
    {
      key: 'on_sale',
      label: 'Onsale',
      items: onSale,
      href: '/products?is_on_sale=true',
    },
  ];

  const firstPopulated = tabs.find((t) => t.items.length > 0);
  const [activeKey, setActiveKey] = useState(firstPopulated?.key || 'featured');

  if (!firstPopulated) return null;

  const activeTab = tabs.find((t) => t.key === activeKey) || tabs[0];

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <div className="flex items-center justify-center gap-4">
          <div className="hidden sm:block h-px flex-1 bg-border" />
          <div
            role="tablist"
            aria-label="Product showcase tabs"
            className="flex flex-wrap items-center justify-center"
          >
            {tabs.map((tab) => {
              const isActive = tab.key === activeTab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveKey(tab.key)}
                  className={`-ml-px first:ml-0 border px-4 py-2 font-serif text-[14px] font-bold transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'relative z-10 border-navy bg-white text-navy'
                      : 'border-border-tab bg-white text-body hover:text-navy'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="hidden sm:block h-px flex-1 bg-border" />
        </div>

        {activeTab.items.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {activeTab.items.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  baseUrl={productBaseUrl}
                  onQuickView={onQuickView}
                />
              ))}
            </div>

            <div className="text-center pt-2">
              <Link
                href={activeTab.href}
                className="inline-flex items-center justify-center rounded-[2px] border border-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
              >
                View All {activeTab.label}
              </Link>
            </div>
          </>
        ) : (
          <EmptyState
            title={`No ${activeTab.label} products yet`}
            description="Check the other tabs or view all furniture."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        )}
      </Container>
    </section>
  );
}
