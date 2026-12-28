'use client';

import Link from 'next/link';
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
  const hasAnyVisualSource =
    categories.length > 0 ||
    featuredProducts.length > 0 ||
    bestSellingProducts.length > 0 ||
    onSaleProducts.length > 0;

  if (!hasAnyVisualSource) return null;

  const resolveBg = (productList, categoryIndex) => {
    const firstProduct = productList?.[0];
    if (firstProduct?.image) {
      return imageUrl(productBaseUrl, firstProduct.image);
    }
    const category = categories?.[categoryIndex] || categories?.[0];
    if (category?.image) {
      return imageUrl(categoryBaseUrl, category.image);
    }
    return PLACEHOLDER_IMAGE;
  };

  const leadCard = {
    index: '01',
    kicker: 'Editor Picks',
    title: 'Top Rated',
    subtitle: 'Highest rated furniture chosen by our customers.',
    href: '/products?is_featured=true',
    bgImage: resolveBg(featuredProducts, 0),
  };

  const sideCards = [
    {
      index: '02',
      kicker: 'Most Loved',
      title: 'Bestselling Products',
      subtitle: 'Popular pieces across living and dining.',
      href: '/products?is_best_selling=true',
      bgImage: resolveBg(bestSellingProducts, 1),
    },
    {
      index: '03',
      kicker: 'Limited Pricing',
      title: 'Onsale Products',
      subtitle: 'Selected furniture at reduced prices.',
      href: '/products?is_on_sale=true',
      bgImage: resolveBg(onSaleProducts, 2),
    },
  ];

  return (
    <section
      aria-label="Featured collections"
      className="livora-outer py-12 md:py-20"
    >
      <Container className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4 text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.3px] text-muted">
              Collections
            </p>
            <h2 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.15]">
              Shop by Highlight
            </h2>
          </div>
          <Link
            href="/products"
            className="text-[12px] font-bold uppercase tracking-[0.8px] text-navy hover:underline underline-offset-4"
          >
            View All &rarr;
          </Link>
        </div>

        {/* Asymmetric Editorial Grid — Zero Overlays over Photography */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
          {/* Lead Feature Card */}
          <Link
            href={leadCard.href}
            className="group block md:col-span-7 text-left space-y-4"
          >
            <div className="aspect-[4/3] w-full overflow-hidden border border-border bg-surface">
              <img
                src={leadCard.bgImage}
                alt={leadCard.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[1px] text-muted tabular-nums">
                  {leadCard.index} &mdash; {leadCard.kicker}
                </p>
                <h3 className="font-serif text-[22px] md:text-[26px] font-bold text-navy leading-[1.2] group-hover:underline underline-offset-4">
                  {leadCard.title}
                </h3>
                <p className="text-[13px] md:text-[14px] text-body leading-[1.5]">
                  {leadCard.subtitle}
                </p>
              </div>
              <span
                aria-hidden="true"
                className="pt-2 text-[16px] text-muted transition-all duration-150 group-hover:translate-x-1 group-hover:text-navy"
              >
                &rarr;
              </span>
            </div>
          </Link>

          {/* Stacked Secondary Pair */}
          <div className="md:col-span-5 space-y-7">
            {sideCards.map((card) => (
              <Link
                key={card.title}
                href={card.href}
                className="group block text-left space-y-3"
              >
                <div className="aspect-[16/9] w-full overflow-hidden border border-border bg-surface">
                  <img
                    src={card.bgImage}
                    alt={card.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_IMAGE;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex items-start justify-between gap-3 border-b border-border pb-3.5">
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[1px] text-muted tabular-nums">
                      {card.index} &mdash; {card.kicker}
                    </p>
                    <h3 className="font-serif text-[19px] md:text-[21px] font-bold text-navy leading-[1.2] group-hover:underline underline-offset-4">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-body leading-[1.5] truncate">
                      {card.subtitle}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="pt-2 text-[15px] text-muted transition-all duration-150 group-hover:translate-x-1 group-hover:text-navy"
                  >
                    &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
