'use client';

import Link from 'next/link';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import Container from '@/components/ui/Container';

export default function TrendingBanner({ product = null, productBaseUrl = '' }) {
  const hasImage = Boolean(product?.image);
  const resolvedSrc = hasImage
    ? imageUrl(productBaseUrl, product.image)
    : PLACEHOLDER_IMAGE;
  const pricing = product ? getProductPricing(product) : null;
  const ctaHref = product?.slug
    ? `/product-details/${product.slug}`
    : '/products?is_new_arrivals=true';

  return (
    <section className="livora-outer border-y border-border bg-surface">
      <Container className="py-12 md:py-20">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-12 items-center">
          {/* Pure Unobstructed Image — Zero Overlay */}
          <div className="md:col-span-6 lg:col-span-7">
            <Link
              href={ctaHref}
              className="group block aspect-[4/3] w-full overflow-hidden border border-border bg-white"
            >
              <img
                src={resolvedSrc}
                alt={product?.name || 'New Trending Collection'}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </Link>
          </div>

          {/* Editorial Story Column */}
          <div className="md:col-span-6 lg:col-span-5 text-left space-y-5">
            <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[1.3px] text-muted">
              <span className="h-[1px] w-7 bg-navy/40 shrink-0" aria-hidden="true" />
              <span>New Trending Collection</span>
            </div>

            <h2 className="font-serif text-[28px] sm:text-[34px] md:text-[38px] font-bold leading-[1.12] text-navy">
              Good Design Is Always in Season
            </h2>

            {product?.name && (
              <div className="border-t border-b border-border py-3.5 space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.9px] text-muted">
                  Featured Piece
                </p>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif text-[16px] font-bold text-navy">
                    {product.name}
                  </p>
                  {pricing?.displayPrice > 0 && (
                    <span className="text-[14px] font-bold text-navy tabular-nums">
                      {formatPrice(pricing.displayPrice)}
                    </span>
                  )}
                </div>
              </div>
            )}

            <p className="text-[14px] text-body leading-[1.65] max-w-md">
              Discover our latest arrivals crafted for calm, practical, and
              lasting everyday spaces.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href={ctaHref}
                className="inline-flex h-11 items-center justify-center gap-2 bg-navy px-7 text-[11px] font-bold uppercase tracking-[0.9px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                <span>Shop Now</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
              <Link
                href="/products?is_new_arrivals=true"
                className="text-[12px] font-bold uppercase tracking-[0.8px] text-navy underline underline-offset-4 hover:opacity-75 transition-opacity duration-150"
              >
                All Arrivals
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
