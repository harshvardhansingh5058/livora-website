'use client';

import Link from 'next/link';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import Container from '@/components/ui/Container';

export default function TrendingBanner({ product = null, productBaseUrl = '' }) {
  const hasImage = Boolean(product?.image);

  return (
    <section className="relative livora-outer overflow-hidden border-y border-border bg-surface">
      <img
        src={hasImage ? imageUrl(productBaseUrl, product.image) : PLACEHOLDER_IMAGE}
        alt={product?.name || 'New Trending Collection'}
        loading="lazy"
        onError={(e) => {
          e.currentTarget.src = PLACEHOLDER_IMAGE;
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-white/80" />

      <Container className="relative z-10 py-12 md:py-20">
        <div className="max-w-xl space-y-4 text-left">
          <h2 className="font-serif text-[26px] sm:text-[32px] md:text-[38px] font-bold leading-[1.2] text-navy">
            New Trending Collection
          </h2>
          <p className="text-[14px] text-body leading-[1.5]">
            We Believe That Good Design is Always in Season
          </p>
          <div className="pt-2">
            <Link
              href="/products?is_new_arrivals=true"
              className="inline-flex items-center justify-center rounded-[2px] border border-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
