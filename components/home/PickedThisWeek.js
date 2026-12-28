'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEye,
  faHeart as faHeartSolid,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';
import Container from '@/components/ui/Container';

function ProductThumb({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={failed ? PLACEHOLDER_IMAGE : src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function PickedThisWeek({
  products = [],
  baseUrl = '',
  onQuickView,
}) {
  const prefersReducedMotion = useReducedMotion();
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();

  if (!products || products.length === 0) return null;

  const lead = products[0];
  const rest = products.slice(1, 4);

  const renderActions = (product) => {
    const wishlisted = isInWishlist(product._id);
    const isToggling = togglingIds.includes(String(product._id));

    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          disabled={isToggling}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-150 cursor-pointer disabled:opacity-60 ${
            wishlisted
              ? 'border-[#0A2947] bg-[#0A2947] text-[#FAF6EE]'
              : 'border-[#D8CEBE] bg-white text-[#0A2947] hover:border-[#0A2947]'
          }`}
        >
          <FontAwesomeIcon
            icon={wishlisted ? faHeartSolid : faHeartRegular}
            className="h-3.5 w-3.5"
          />
        </button>

        {onQuickView && (
          <button
            type="button"
            onClick={() => onQuickView(product)}
            aria-label={`Quick view ${product.name}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#D8CEBE] bg-white text-[#0A2947] hover:border-[#0A2947] transition-colors duration-150 cursor-pointer"
          >
            <FontAwesomeIcon icon={faEye} className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    );
  };

  const leadPricing = getProductPricing(lead);
  const leadHref = lead.slug ? `/product-details/${lead.slug}` : '/products';
  const leadCategory =
    lead.sub_category_id?.name ||
    lead.parent_category_id?.name ||
    'Featured';

  return (
    <section
      aria-label="Picked for this week"
      className="livora-outer border-b border-[#D8CEBE] bg-[#FAF6EE] py-14 md:py-24"
    >
      <Container className="space-y-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-[#D8CEBE] pb-4 text-left">
          <div className="space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-[1.4px] text-[#8C6239]">
              Catalogue
            </p>
            <h2 className="font-serif text-[28px] md:text-[34px] font-bold text-[#0A2947] leading-[1.15]">
              Picked for this week
            </h2>
          </div>

          <Link
            href="/products"
            className="text-[12px] font-bold uppercase tracking-[0.8px] text-[#0A2947] border-b border-[#0A2947] pb-0.5 self-start sm:self-auto hover:opacity-75"
          >
            View All Products &rarr;
          </Link>
        </div>

        {/* Uneven Grid: 1 Large Lead Product + Smaller Stacked Pieces */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          {/* Large Lead Product */}
          <motion.article
            initial={prefersReducedMotion ? false : { y: 16 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`group text-left ${
              rest.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
            }`}
          >
            <Link
              href={leadHref}
              className="block aspect-[4/3] w-full overflow-hidden border border-[#D8CEBE] bg-white"
            >
              <ProductThumb
                src={imageUrl(baseUrl, lead.image)}
                alt={lead.name || 'Featured product'}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </Link>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-4 border-b border-[#D8CEBE] pb-5">
              <div className="space-y-1.5 min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-[1px] text-[#8C6239]">
                  {leadCategory}
                </p>
                <h3 className="font-serif text-[22px] sm:text-[26px] font-bold text-[#0A2947] leading-snug">
                  <Link href={leadHref} className="hover:underline underline-offset-4">
                    {lead.name}
                  </Link>
                </h3>
                {(lead.short_description || lead.description) && (
                  <p className="max-w-lg text-[13px] text-[#555555] leading-[1.55] line-clamp-2">
                    {lead.short_description || lead.description}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-end gap-2.5 shrink-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-[18px] font-bold text-[#0A2947] tabular-nums">
                    {formatPrice(leadPricing.displayPrice)}
                  </span>
                  {leadPricing.originalPrice !== null && (
                    <span className="text-[13px] text-[#888888] line-through tabular-nums">
                      {formatPrice(leadPricing.originalPrice)}
                    </span>
                  )}
                </div>
                {renderActions(lead)}
              </div>
            </div>
          </motion.article>

          {/* Smaller Products Column */}
          {rest.length > 0 && (
            <div className="lg:col-span-5 divide-y divide-[#D8CEBE] border-t border-b border-[#D8CEBE]">
              {rest.map((product) => {
                const pricing = getProductPricing(product);
                const href = product.slug
                  ? `/product-details/${product.slug}`
                  : '/products';
                const cat =
                  product.sub_category_id?.name ||
                  product.parent_category_id?.name ||
                  'Piece';

                return (
                  <article
                    key={product._id}
                    className="group flex items-center gap-4 py-5 text-left"
                  >
                    <Link
                      href={href}
                      className="h-24 w-28 sm:h-28 sm:w-32 shrink-0 overflow-hidden border border-[#D8CEBE] bg-white"
                    >
                      <ProductThumb
                        src={imageUrl(baseUrl, product.image)}
                        alt={product.name || 'Furniture piece'}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-[1px] text-[#8C6239] truncate">
                        {cat}
                      </p>
                      <h3 className="font-serif text-[17px] font-bold text-[#0A2947] leading-snug truncate">
                        <Link href={href} className="hover:underline underline-offset-4">
                          {product.name}
                        </Link>
                      </h3>
                      <div className="flex items-baseline gap-2 pt-0.5">
                        <span className="text-[14px] font-bold text-[#0A2947] tabular-nums">
                          {formatPrice(pricing.displayPrice)}
                        </span>
                        {pricing.originalPrice !== null && (
                          <span className="text-[12px] text-[#888888] line-through tabular-nums">
                            {formatPrice(pricing.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0">{renderActions(product)}</div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
