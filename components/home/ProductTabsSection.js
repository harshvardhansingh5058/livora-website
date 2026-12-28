'use client';

import { useState } from 'react';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import EditorialProductCard from '@/components/home/EditorialProductCard';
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
    <section className="livora-outer py-12 md:py-20 border-t border-border">
      <Container className="space-y-9">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-4 text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] text-muted">
              Curated Catalogue
            </p>
            <h2 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.15]">
              Explore Our Pieces
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Product showcase tabs"
            className="flex flex-wrap items-center gap-6 -mb-[17px]"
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
                  className={`pb-3.5 text-[13px] font-bold uppercase tracking-[0.7px] border-b-2 transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'border-navy text-navy'
                      : 'border-transparent text-muted hover:text-navy'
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
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10 lg:grid-cols-4">
              {activeTab.items.map((product) => (
                <EditorialProductCard
                  key={product._id}
                  product={product}
                  baseUrl={productBaseUrl}
                  onQuickView={onQuickView}
                />
              ))}
            </div>

            <div className="flex justify-center pt-2">
              <Link
                href={activeTab.href}
                className="inline-flex h-11 items-center justify-center gap-2 border border-navy bg-white px-7 text-[11px] font-bold uppercase tracking-[0.9px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
              >
                <span>View All {activeTab.label}</span>
                <span aria-hidden="true">&rarr;</span>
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
