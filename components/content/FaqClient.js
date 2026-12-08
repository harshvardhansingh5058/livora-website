'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMinus, faPlus } from '@fortawesome/free-solid-svg-icons';
import { fetchFaqsData } from '@/lib/contentApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

export function FaqPageSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-9 w-72" />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-11 w-24" />
          ))}
        </div>
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-14 w-full" />
          ))}
        </div>
      </Container>
    </section>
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
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: 'Frequently Asked Questions' }]} />

      <div className="border-b border-border pb-5 space-y-2 text-left">
        <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
          Frequently Asked Questions
        </h1>
        <p className="max-w-2xl text-[14px] text-body leading-[1.5]">
          Answers on timber care, delivery across India, and 7-day returns.
        </p>
      </div>

      {categories.length > 0 && (
        <div role="tablist" aria-label="FAQ categories" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={!activeCategory}
            onClick={() => handleSelectCategory('')}
            className={`h-10 rounded-[2px] border px-4 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
              !activeCategory
                ? 'border-navy bg-navy text-white'
                : 'border-border bg-white text-body hover:border-navy hover:text-navy'
            }`}
          >
            All
          </button>

          {categories.map((cat) => {
            const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(cat)}
                className={`h-10 rounded-[2px] border px-4 text-[13px] font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'border-navy bg-navy text-white'
                    : 'border-border bg-white text-body hover:border-navy hover:text-navy'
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
            <Skeleton key={idx} className="h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load FAQs"
          message={error}
          onRetry={() => loadFaqs(activeCategory)}
        />
      ) : groupedFaqs.length === 0 ? (
        <EmptyState
          title="No FAQs available yet"
          description={
            activeCategory
              ? `No questions found under "${activeCategory}".`
              : 'Questions and answers will appear here once published.'
          }
          actionLabel={activeCategory ? 'View All Categories' : 'Browse Products'}
          actionHref={activeCategory ? undefined : '/products'}
          onAction={activeCategory ? () => handleSelectCategory('') : undefined}
        />
      ) : (
        <div className="space-y-8 max-w-3xl">
          {groupedFaqs.map(([categoryName, items]) => (
            <section key={categoryName} className="text-left">
              <h2 className="font-serif text-[16px] font-bold text-navy pb-3 border-b border-border">
                {categoryName}
              </h2>

              <div className="divide-y divide-border border-b border-border">
                {items.map((faq, idx) => {
                  const key = faq._id || `${categoryName}-${idx}`;
                  const isOpen = openId === key;

                  return (
                    <div key={key} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenId(isOpen ? null : key)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <h3 className="font-serif text-[15px] font-bold text-navy">
                          {faq.question}
                        </h3>
                        <FontAwesomeIcon
                          icon={isOpen ? faMinus : faPlus}
                          className="h-3.5 w-3.5 shrink-0 text-body"
                        />
                      </button>

                      {isOpen && (
                        <p className="mt-2.5 pr-8 text-[14px] text-body leading-[1.5] whitespace-pre-line">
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
      </Container>
    </section>
  );
}
