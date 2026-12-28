'use client';

import { useRef } from 'react';
import Link from 'next/link';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import Container from '@/components/ui/Container';

export default function TrendingBanner({ product = null, productBaseUrl = '' }) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  if (!product) return null;

  const resolvedSrc = product.image
    ? imageUrl(productBaseUrl, product.image)
    : PLACEHOLDER_IMAGE;
  const pricing = getProductPricing(product);
  const ctaHref = product.slug
    ? `/product-details/${product.slug}`
    : '/products?is_new_arrivals=true';
  const categoryLabel =
    product.sub_category_id?.name ||
    product.parent_category_id?.name ||
    'New Arrival';

  return (
    <section
      ref={sectionRef}
      aria-label="New arrival spotlight"
      className="livora-outer border-y border-border bg-[#F5ECDC]/45"
    >
      <Container className="py-12 md:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-0 items-center">
          {/* Large Product Photo with Light Parallax & Clip-Path Wipe */}
          <div className="lg:col-span-7">
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { clipPath: 'inset(0 100% 0 0)', opacity: 0.5 }
              }
              whileInView={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { clipPath: 'inset(0 0% 0 0)', opacity: 1 }
              }
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="aspect-[4/3] w-full overflow-hidden border border-border bg-white"
            >
              <Link href={ctaHref} className="group block h-full w-full">
                <motion.img
                  src={resolvedSrc}
                  alt={product.name || 'New Arrival'}
                  loading="lazy"
                  style={prefersReducedMotion ? undefined : { y: imageY, scale: 1.12 }}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-full w-full object-cover"
                />
              </Link>
            </motion.div>
          </div>

          {/* Overlapping Editorial Story Card */}
          <div className="lg:col-span-5 lg:-ml-12 relative z-10">
            <div className="border-t-2 border-navy bg-white p-7 sm:p-9 text-left shadow-[0_12px_36px_rgba(10,41,71,0.08)] space-y-5">
              <div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
                <span className="h-[1px] w-6 bg-[#8C6239] shrink-0" aria-hidden="true" />
                <span>{categoryLabel}</span>
              </div>

              <h2 className="font-serif text-[26px] sm:text-[32px] font-bold leading-[1.15] text-navy">
                {product.name}
              </h2>

              {(product.short_description || product.description) && (
                <p className="text-[14px] text-body leading-[1.65] line-clamp-3">
                  {product.short_description || product.description}
                </p>
              )}

              {pricing.displayPrice > 0 && (
                <div className="flex flex-wrap items-baseline gap-3 border-y border-border py-3">
                  <span className="text-[18px] font-bold text-navy tabular-nums">
                    {formatPrice(pricing.displayPrice)}
                  </span>
                  {pricing.originalPrice !== null && (
                    <span className="text-[13px] text-muted line-through tabular-nums">
                      {formatPrice(pricing.originalPrice)}
                    </span>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Link
                  href={ctaHref}
                  className="inline-flex h-10 items-center justify-center bg-navy px-6 text-[11px] font-bold uppercase tracking-[0.9px] text-[#F5ECDC] hover:bg-navy-hover transition-colors duration-150"
                >
                  View Product
                </Link>
                <Link
                  href="/products?is_new_arrivals=true"
                  className="group inline-block text-[12px] font-bold uppercase tracking-[0.8px] text-navy"
                >
                  <span>New Arrivals &rarr;</span>
                  <span className="block h-[1.5px] w-full origin-left scale-x-0 bg-navy transition-transform duration-200 group-hover:scale-x-100" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
