'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronDown,
  faCircleQuestion,
} from '@fortawesome/free-solid-svg-icons';
import { fetchFaqsData } from '@/lib/contentApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

export function FaqPageSkeleton() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-5 w-52" />
      <Skeleton className="h-10 w-72" />
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((idx) => (
          <Skeleton key={idx} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2, 3, 4].map((idx) => (
          <Skeleton key={idx} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function FaqClient({
  initialFaqs = [],
  initialCategories = [],
  initialError = '',
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get('category') || '';

  const [faqs, setFaqs] = useState(initialFaqs);
  const [categories, setCategories] = useState(initialCategories);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [openId, setOpenId] = useState(initialFaqs?.[0]?._id || null);

  const [initialCatUsed] = useState(activeCategory);
  const [hasHydrated, setHasHydrated] = useState(false);

  const loadFaqs = useCallback(async (category = '') => {
    setLoading(true);
    setError('');
    const result = await fetchFaqsData(category);
    setFaqs(result.faqs);
    if (result.categories.length > 0) {
      setCategories(result.categories);
    }
    setError(result.error);
    setOpenId(result.faqs?.[0]?._id || null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!hasHydrated) {
      setHasHydrated(true);
      if (activeCategory === initialCatUsed && !initialError) {
        return;
      }
    }
    loadFaqs(activeCategory);
  }, [activeCategory, hasHydrated, initialCatUsed, initialError, loadFaqs]);

  const handleSelectCategory = (cat) => {
    if (cat) {
      router.push(`/frequently-questions?category=${encodeURIComponent(cat)}`);
    } else {
      router.push('/frequently-questions');
    }
  };

  // Group FAQs by category for display
  const groupedFaqs = useMemo(() => {
    const groups = new Map();
    for (const item of faqs) {
      const cat = item?.category || 'General';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(item);
    }
    return Array.from(groups.entries());
  }, [faqs]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: 'Frequently Asked Questions' }]} />

      <div className="border-b border-sage pb-6 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          Help Centre
        </p>
        <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-navy/75 leading-relaxed">
          Answers to common questions about Livora furniture materials, finishes,
          delivery timelines, and care.
        </p>
      </div>

      {/* Category Filter Tabs */}
      {categories.length > 0 && (
        <div
          role="tablist"
          aria-label="FAQ categories"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!activeCategory}
            onClick={() => handleSelectCategory('')}
            className={`rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              !activeCategory
                ? 'border-navy bg-navy text-white'
                : 'border-sage bg-white text-navy hover:border-brown hover:text-brown'
            }`}
          >
            All
          </button>

          {categories.map((cat) => {
            const isActive =
              activeCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(cat)}
                className={`rounded-full border px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'border-navy bg-navy text-white'
                    : 'border-sage bg-white text-navy hover:border-brown hover:text-brown'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to Load FAQs"
          message={error}
          onRetry={() => loadFaqs(activeCategory)}
        />
      ) : groupedFaqs.length === 0 ? (
        <EmptyState
          icon={faCircleQuestion}
          title="No FAQs available yet"
          description={
            activeCategory
              ? `There are no questions listed under "${activeCategory}" right now.`
              : 'Frequently asked questions will appear here once published.'
          }
          actionLabel={activeCategory ? 'View All Categories' : 'Browse Products'}
          actionHref={activeCategory ? undefined : '/products'}
          onAction={activeCategory ? () => handleSelectCategory('') : undefined}
        />
      ) : (
        <div className="space-y-8">
          {groupedFaqs.map(([categoryName, items]) => (
            <section
              key={categoryName}
              className="rounded-2xl border border-sage bg-white p-6 sm:p-8 shadow-xs"
            >
              <h2 className="font-serif text-xl font-bold text-navy border-b border-sage/70 pb-3 mb-4">
                {categoryName}
              </h2>

              <div className="divide-y divide-sage/60">
                {items.map((faq, idx) => {
                  const key = faq._id || `${categoryName}-${idx}`;
                  const isOpen = openId === key;

                  return (
                    <div key={key} className="py-3.5 first:pt-0 last:pb-0">
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : key)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 py-1 text-left cursor-pointer group"
                      >
                        <h3 className="font-serif text-base sm:text-lg font-semibold text-navy group-hover:text-brown transition-colors">
                          {faq.question}
                        </h3>
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-sage text-navy transition-all ${
                            isOpen
                              ? 'border-navy bg-navy text-white rotate-180'
                              : 'bg-cream-soft'
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={faChevronDown}
                            className="h-3 w-3"
                          />
                        </span>
                      </button>

                      {isOpen && (
                        <p className="mt-2.5 pr-10 text-sm text-navy/80 leading-relaxed whitespace-pre-line">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
