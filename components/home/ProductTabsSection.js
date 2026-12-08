'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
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
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col items-center gap-5">
        <div className="text-center space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Our Catalogue
          </p>
          <h2 className="font-serif text-3xl font-bold text-navy">
            Curated Furniture Collections
          </h2>
        </div>

        {/* Reference-style Tab Switcher */}
        <div
          role="tablist"
          aria-label="Product showcase tabs"
          className="inline-flex flex-wrap items-center justify-center rounded-lg border border-sage bg-white p-1 shadow-xs"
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
                className={`rounded-md px-5 py-2 text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-navy text-white shadow-xs'
                    : 'text-navy/75 hover:text-brown'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab.items.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {activeTab.items.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                baseUrl={productBaseUrl}
                onQuickView={onQuickView}
              />
            ))}
          </div>

          <div className="flex justify-center pt-1">
            <Link
              href={activeTab.href}
              className="inline-flex items-center gap-2 rounded-lg border border-navy px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-navy hover:bg-navy hover:text-white transition-colors"
            >
              <span>View All {activeTab.label}</span>
              <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
            </Link>
          </div>
        </>
      ) : (
        <EmptyState
          title={`No ${activeTab.label} products yet`}
          description="Check our other curated tabs or explore the full catalogue."
          actionLabel="Browse All Products"
          actionHref="/products"
        />
      )}
    </section>
  );
}
