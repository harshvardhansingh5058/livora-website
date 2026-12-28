'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import Container from '@/components/ui/Container';

export default function PromoCards({
  categories = [],
  featuredProducts = [],
  bestSellingProducts = [],
  onSaleProducts = [],
  categoryBaseUrl = '',
  productBaseUrl = '',
}) {
  const prefersReducedMotion = useReducedMotion();

  const resolveProductFallback = (list) =>
    list?.[0]?.image ? imageUrl(productBaseUrl, list[0].image) : PLACEHOLDER_IMAGE;

  const realCats = Array.isArray(categories) ? categories.slice(0, 4) : [];

  const cards =
    realCats.length > 0
      ? realCats.map((cat, idx) => ({
          key: cat._id || cat.slug || idx,
          index: String(idx + 1).padStart(2, '0'),
          title: cat.name,
          subtitle: cat.description || '',
          href: `/categories/${cat.slug}`,
          image: cat.image
            ? imageUrl(categoryBaseUrl, cat.image)
            : resolveProductFallback(
                idx === 0
                  ? featuredProducts
                  : idx === 1
                    ? bestSellingProducts
                    : onSaleProducts
              ),
        }))
      : [
          {
            key: 'featured',
            index: '01',
            title: 'Featured',
            subtitle: '',
            href: '/products?is_featured=true',
            image: resolveProductFallback(featuredProducts),
          },
          {
            key: 'bestselling',
            index: '02',
            title: 'Bestselling',
            subtitle: '',
            href: '/products?is_best_selling=true',
            image: resolveProductFallback(bestSellingProducts),
          },
          {
            key: 'onsale',
            index: '03',
            title: 'On Sale',
            subtitle: '',
            href: '/products?is_on_sale=true',
            image: resolveProductFallback(onSaleProducts),
          },
        ];

  if (cards.length === 0) return null;

  const lead = cards[0];
  const secondary = cards.slice(1, 3);
  const fourth = cards[3];

  const wipeInitial = prefersReducedMotion
    ? { opacity: 0 }
    : { clipPath: 'inset(0 0 100% 0)', opacity: 0.4 };
  const wipeTarget = prefersReducedMotion
    ? { opacity: 1 }
    : { clipPath: 'inset(0 0 0% 0)', opacity: 1 };

  return (
    <section
      aria-label="Shop by category"
      className="livora-outer py-12 md:py-20"
    >
      <Container className="space-y-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-border pb-4 text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Shop by Category
            </p>
            <h2 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.15]">
              Browse Categories
            </h2>
          </div>

          <Link
            href="/categories"
            className="group inline-block text-[12px] font-bold uppercase tracking-[0.8px] text-navy"
          >
            <span>All Categories &rarr;</span>
            <span className="block h-[1.5px] w-full origin-left scale-x-0 bg-navy transition-transform duration-200 group-hover:scale-x-100" />
          </Link>
        </div>

        {/* Uneven Editorial Grid */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
          {/* Left Lead Category with Overlapping Caption Plate */}
          <Link
            href={lead.href}
            className={`group block text-left ${
              secondary.length > 0 ? 'md:col-span-7' : 'md:col-span-12'
            }`}
          >
            <motion.div
              initial={wipeInitial}
              whileInView={wipeTarget}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="aspect-[16/10] w-full overflow-hidden border border-border bg-surface"
            >
              <img
                src={lead.image}
                alt={lead.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            </motion.div>

            <div className="relative z-10 -mt-8 ml-4 sm:ml-6 mr-4 sm:mr-10 border-t-2 border-navy bg-[#F5ECDC] px-5 py-4 sm:px-6 sm:py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-[1px] text-[#8C6239] tabular-nums">
                    {lead.index}
                  </p>
                  <h3 className="font-serif text-[22px] sm:text-[24px] font-bold text-navy leading-[1.2]">
                    <span className="relative inline-block">
                      {lead.title}
                      <span className="absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-navy transition-transform duration-200 group-hover:scale-x-100" />
                    </span>
                  </h3>
                  {lead.subtitle && (
                    <p className="text-[13px] text-body leading-[1.5] line-clamp-2">
                      {lead.subtitle}
                    </p>
                  )}
                </div>
                <span
                  aria-hidden="true"
                  className="pt-2 text-[16px] text-navy transition-transform duration-200 group-hover:translate-x-1"
                >
                  &rarr;
                </span>
              </div>
            </div>
          </Link>

          {/* Right Column */}
          {secondary.length > 0 && (
            <div className="md:col-span-5 space-y-8">
              {secondary.map((card, i) => (
                <Link
                  key={card.key}
                  href={card.href}
                  className="group block text-left space-y-3"
                >
                  <motion.div
                    initial={wipeInitial}
                    whileInView={wipeTarget}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.65,
                      delay: i * 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`w-full overflow-hidden border border-border bg-surface ${
                      secondary.length === 1
                        ? 'aspect-[4/3]'
                        : i === 0
                          ? 'aspect-[16/10]'
                          : 'aspect-[4/3]'
                    }`}
                  >
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = PLACEHOLDER_IMAGE;
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </motion.div>

                  <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                    <div className="space-y-1 min-w-0">
                      <p className="text-[11px] font-bold uppercase tracking-[1px] text-[#8C6239] tabular-nums">
                        {card.index}
                      </p>
                      <h3 className="font-serif text-[20px] font-bold text-navy leading-[1.2]">
                        <span className="relative inline-block">
                          {card.title}
                          <span className="absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-left scale-x-0 bg-navy transition-transform duration-200 group-hover:scale-x-100" />
                        </span>
                      </h3>
                      {card.subtitle && (
                        <p className="text-[13px] text-body leading-[1.5] truncate">
                          {card.subtitle}
                        </p>
                      )}
                    </div>
                    <span
                      aria-hidden="true"
                      className="pt-2 text-[15px] text-muted transition-all duration-200 group-hover:translate-x-1 group-hover:text-navy"
                    >
                      &rarr;
                    </span>
                  </div>
                </Link>
              ))}

              {fourth && (
                <Link
                  href={fourth.href}
                  className="group flex items-center justify-between gap-4 border border-border bg-surface px-5 py-4 text-left hover:border-navy transition-colors duration-150"
                >
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#8C6239] tabular-nums">
                      {fourth.index}
                    </p>
                    <p className="font-serif text-[18px] font-bold text-navy truncate">
                      {fourth.title}
                    </p>
                  </div>
                  <span className="text-[14px] text-navy transition-transform duration-200 group-hover:translate-x-1">
                    &rarr;
                  </span>
                </Link>
              )}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
