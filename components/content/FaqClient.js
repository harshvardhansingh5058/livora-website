'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faChevronDown,
  faEnvelope,
  faHeadset,
  faMagnifyingGlass,
  faPhone,
  faXmark,
} from '@fortawesome/free-solid-svg-icons';
import { fetchFaqsData } from '@/lib/contentApi';
import {
  DEFAULT_SITE_CONFIG,
  fetchSiteConfigCached,
} from '@/lib/siteConfig';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

export function FaqPageSkeleton() {
  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-44 w-full rounded-[6px]" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[248px_minmax(0,1fr)]">
          <div className="space-y-4">
            <Skeleton className="h-56 w-full rounded-[6px]" />
            <Skeleton className="h-40 w-full rounded-[6px]" />
          </div>
          <div className="space-y-3">
            <Skeleton className="h-6 w-44" />
            {[0, 1, 2, 3, 4].map((idx) => (
              <Skeleton key={idx} className="h-16 w-full rounded-[6px]" />
            ))}
          </div>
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
  const [searchQuery, setSearchQuery] = useState('');
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);

  const firstFaqKey = initialFaqs?.[0]
    ? initialFaqs[0]._id || `${initialFaqs[0].category || 'General'}-0`
    : null;
  const [openKeys, setOpenKeys] = useState(() =>
    firstFaqKey ? [firstFaqKey] : []
  );

  const [initialCatUsed] = useState(activeCategory);
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchSiteConfigCached().then((cfg) => {
      if (mounted && cfg) setSiteConfig(cfg);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const loadFaqs = useCallback(async (category = '') => {
    setLoading(true);
    setError('');
    const result = await fetchFaqsData(category);
    setFaqs(result.faqs);
    if (result.categories.length > 0) {
      setCategories(result.categories);
    }
    setError(result.error);
    const nextFirstKey = result.faqs?.[0]
      ? result.faqs[0]._id || `${result.faqs[0].category || 'General'}-0`
      : null;
    setOpenKeys(nextFirstKey ? [nextFirstKey] : []);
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

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return faqs;
    return faqs.filter((item) => {
      const question = (item?.question || '').toLowerCase();
      const answer = (item?.answer || '').toLowerCase();
      const cat = (item?.category || '').toLowerCase();
      return question.includes(q) || answer.includes(q) || cat.includes(q);
    });
  }, [faqs, searchQuery]);

  const groupedFaqs = useMemo(() => {
    const groups = new Map();
    for (const item of filteredFaqs) {
      const cat = item?.category || 'General';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(item);
    }
    return Array.from(groups.entries());
  }, [filteredFaqs]);

  const allVisibleKeys = useMemo(() => {
    const keys = [];
    for (const [categoryName, items] of groupedFaqs) {
      items.forEach((faq, idx) => {
        keys.push(faq._id || `${categoryName}-${idx}`);
      });
    }
    return keys;
  }, [groupedFaqs]);

  const allExpanded =
    allVisibleKeys.length > 0 &&
    allVisibleKeys.every((key) => openKeys.includes(key));

  const toggleItem = (key) => {
    setOpenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const toggleExpandAll = () => {
    if (allExpanded) {
      setOpenKeys([]);
    } else {
      setOpenKeys(allVisibleKeys);
    }
  };

  const topicCount = categories.length || groupedFaqs.length;
  const headingLabel = searchQuery.trim()
    ? `Results for "${searchQuery.trim()}"`
    : activeCategory || 'All Questions';

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: 'Frequently Asked Questions' }]} />

        {/* Editorial Help Center Hero */}
        <div className="relative overflow-hidden rounded-[6px] border border-border bg-surface px-6 py-8 md:px-10 md:py-10">
          <svg
            viewBox="0 0 360 180"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -bottom-8 h-[190px] w-[360px] opacity-85"
          >
            <path
              d="M60 180C125 84 225 40 360 56V180H60Z"
              fill="#E8D8BC"
              fillOpacity="0.45"
            />
            <path
              d="M140 180C196 108 268 78 360 96V180H140Z"
              fill="#0A2947"
              fillOpacity="0.08"
            />
          </svg>

          <div className="relative z-10 max-w-2xl space-y-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted">
              Help Center
            </p>
            <div className="space-y-2">
              <h1 className="font-serif text-[26px] sm:text-[32px] md:text-[36px] font-bold text-navy leading-[1.15]">
                Frequently Asked Questions
              </h1>
              <p className="text-[14px] text-body leading-[1.6]">
                Answers on timber care, delivery across India, and 7-day returns.
              </p>
            </div>

            {/* Instant Search */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex h-11 w-full max-w-md items-center rounded-[6px] border border-border bg-white px-3.5 shadow-[0_2px_10px_rgba(10,41,71,0.04)] focus-within:border-navy transition-colors duration-150">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="h-3.5 w-3.5 shrink-0 text-muted"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions or answers..."
                  aria-label="Search FAQs"
                  className="w-full h-full bg-transparent px-3 text-[13px] text-navy placeholder:text-muted focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-navy cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faXmark} className="h-3 w-3" />
                  </button>
                )}
              </div>

              {!loading && !error && faqs.length > 0 && (
                <p className="text-[12px] text-muted shrink-0">
                  {faqs.length} {faqs.length === 1 ? 'question' : 'questions'}
                  {topicCount > 0
                    ? ` · ${topicCount} ${topicCount === 1 ? 'topic' : 'topics'}`
                    : ''}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 2-Column Layout: Sticky Categories & Support Sidebar + Accordion Cards */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[248px_minmax(0,1fr)] items-start">
          {/* Left Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-[84px]">
            {categories.length > 0 && (
              <div className="rounded-[6px] border border-border bg-white p-4 text-left">
                <p className="hidden lg:block px-2 pb-2.5 text-[11px] font-bold uppercase tracking-[0.8px] text-muted">
                  Browse by Topic
                </p>
                <div
                  role="tablist"
                  aria-label="FAQ categories"
                  className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!activeCategory}
                    onClick={() => handleSelectCategory('')}
                    className={`flex items-center justify-between gap-2 rounded-[6px] px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-150 shrink-0 lg:w-full cursor-pointer ${
                      !activeCategory
                        ? 'bg-navy text-white shadow-[0_2px_8px_rgba(10,41,71,0.16)]'
                        : 'bg-surface text-body hover:bg-btn-grey hover:text-navy lg:bg-transparent lg:hover:bg-surface'
                    }`}
                  >
                    <span>All Topics</span>
                    {!activeCategory && !loading && (
                      <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                        {faqs.length}
                      </span>
                    )}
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
                        className={`flex items-center justify-between gap-2 rounded-[6px] px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-150 shrink-0 lg:w-full cursor-pointer ${
                          isActive
                            ? 'bg-navy text-white shadow-[0_2px_8px_rgba(10,41,71,0.16)]'
                            : 'bg-surface text-body hover:bg-btn-grey hover:text-navy lg:bg-transparent lg:hover:bg-surface'
                        }`}
                      >
                        <span className="truncate">{cat}</span>
                        {isActive && !loading && (
                          <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">
                            {faqs.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Desktop Support Card */}
            <div className="hidden lg:block rounded-[6px] border border-border bg-surface p-5 text-left space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white border border-[#E8D8BC] text-navy">
                  <FontAwesomeIcon icon={faHeadset} className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif text-[16px] font-bold text-navy leading-snug">
                    Still need help?
                  </h2>
                  <p className="text-[12px] text-muted">Support 10am – 7pm</p>
                </div>
              </div>

              <div className="space-y-2 text-[12px] text-body">
                <a
                  href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 hover:text-navy hover:font-medium transition-colors duration-150"
                >
                  <FontAwesomeIcon
                    icon={faPhone}
                    className="h-3 w-3 shrink-0 text-muted"
                  />
                  <span>{siteConfig.phone}</span>
                </a>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="flex items-center gap-2 hover:text-navy hover:font-medium transition-colors duration-150 truncate"
                >
                  <FontAwesomeIcon
                    icon={faEnvelope}
                    className="h-3 w-3 shrink-0 text-muted"
                  />
                  <span className="truncate">{siteConfig.email}</span>
                </a>
              </div>

              <Link
                href="/contact-us"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[6px] bg-navy px-4 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                <span>Contact Us</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </Link>
            </div>
          </aside>

          {/* Right Main Content */}
          <div className="space-y-6 text-left min-w-0">
            {loading ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-1">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-5 w-24" />
                </div>
                {[0, 1, 2, 3, 4].map((idx) => (
                  <Skeleton key={idx} className="h-[68px] w-full rounded-[6px]" />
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
                title={
                  searchQuery.trim()
                    ? 'No matching questions found'
                    : 'No FAQs available yet'
                }
                description={
                  searchQuery.trim()
                    ? `Try a different keyword or clear your search for "${searchQuery.trim()}".`
                    : activeCategory
                      ? `No questions found under "${activeCategory}".`
                      : 'Questions and answers will appear here once published.'
                }
                actionLabel={
                  searchQuery.trim()
                    ? 'Clear Search'
                    : activeCategory
                      ? 'View All Categories'
                      : 'Browse Products'
                }
                actionHref={
                  !searchQuery.trim() && !activeCategory
                    ? '/products'
                    : undefined
                }
                onAction={
                  searchQuery.trim()
                    ? () => setSearchQuery('')
                    : activeCategory
                      ? () => handleSelectCategory('')
                      : undefined
                }
              />
            ) : (
              <>
                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <h2 className="font-serif text-[20px] font-bold text-navy truncate">
                      {headingLabel}
                    </h2>
                    <span className="inline-flex items-center rounded-full border border-border bg-surface px-2.5 py-0.5 text-[11px] font-bold text-navy shrink-0">
                      {filteredFaqs.length}
                    </span>
                  </div>

                  {allVisibleKeys.length > 1 && (
                    <button
                      type="button"
                      onClick={toggleExpandAll}
                      className="text-[12px] font-medium text-navy hover:underline cursor-pointer shrink-0"
                    >
                      {allExpanded ? 'Collapse all' : 'Expand all'}
                    </button>
                  )}
                </div>

                {/* Grouped Accordion Cards */}
                <div className="space-y-8">
                  {groupedFaqs.map(([categoryName, items]) => (
                    <section key={categoryName} className="space-y-3">
                      {groupedFaqs.length > 1 && (
                        <div className="flex items-center gap-2 pt-1">
                          <h3 className="font-serif text-[16px] font-bold text-navy">
                            {categoryName}
                          </h3>
                          <span className="text-[12px] text-muted">
                            ({items.length})
                          </span>
                        </div>
                      )}

                      <div className="space-y-3">
                        {items.map((faq, idx) => {
                          const key = faq._id || `${categoryName}-${idx}`;
                          const isOpen = openKeys.includes(key);
                          const numberLabel = String(idx + 1).padStart(2, '0');

                          return (
                            <article
                              key={key}
                              className={`rounded-[6px] border bg-white transition-all duration-150 ${
                                isOpen
                                  ? 'border-navy/40 shadow-[0_3px_14px_rgba(10,41,71,0.06)]'
                                  : 'border-border hover:border-navy/30'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => toggleItem(key)}
                                aria-expanded={isOpen}
                                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <span
                                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors duration-150 ${
                                      isOpen
                                        ? 'bg-navy text-white'
                                        : 'bg-surface text-muted border border-border'
                                    }`}
                                  >
                                    {numberLabel}
                                  </span>
                                  <h4 className="font-serif text-[15px] md:text-[16px] font-bold text-navy leading-[1.35]">
                                    {faq.question}
                                  </h4>
                                </div>

                                <span
                                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                                    isOpen
                                      ? 'border-navy bg-navy text-white rotate-180'
                                      : 'border-border bg-white text-body'
                                  }`}
                                >
                                  <FontAwesomeIcon
                                    icon={faChevronDown}
                                    className="h-3 w-3"
                                  />
                                </span>
                              </button>

                              {isOpen && (
                                <div className="border-t border-border/70 px-5 py-4 sm:pl-[66px]">
                                  <p className="text-[14px] text-body leading-[1.65] whitespace-pre-line">
                                    {faq.answer}
                                  </p>
                                </div>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  ))}
                </div>
              </>
            )}

            {/* Bottom Support CTA Card */}
            <div className="rounded-[6px] border border-border bg-surface p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-serif text-[18px] font-bold text-navy">
                  Didn&apos;t find your answer?
                </h3>
                <p className="text-[13px] text-body">
                  Our team is happy to help with orders, dimensions, or wood care.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <Link
                  href="/contact-us"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
                >
                  <span>Contact Us</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
                </Link>
                <Link
                  href="/products"
                  className="inline-flex h-10 items-center justify-center rounded-[6px] border border-navy bg-white px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                >
                  Browse Products
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
