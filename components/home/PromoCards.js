'use client';

import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';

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

  const cards = [
    {
      title: 'Top Rated',
      eyebrow: 'Design Creative',
      href: '/products?is_featured=true',
      bgImage: resolveBg(featuredProducts, 0),
    },
    {
      title: 'Bestselling Products',
      eyebrow: 'Most Loved Pieces',
      href: '/products?is_best_selling=true',
      bgImage: resolveBg(bestSellingProducts, 1),
    },
    {
      title: 'Onsale Products',
      eyebrow: 'Seasonal Savings',
      href: '/products?is_on_sale=true',
      bgImage: resolveBg(onSaleProducts, 2),
    },
  ];

  return (
    <section aria-label="Featured collections" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.title}
            href={card.href}
            className="group relative aspect-[16/10] overflow-hidden rounded-xl border border-sage bg-navy shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:border-brown hover:shadow-lg"
          >
            <img
              src={card.bgImage}
              alt={card.title}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/45 to-navy/15 transition-opacity group-hover:from-navy/95" />

            <div className="absolute inset-0 flex flex-col justify-end p-6 text-white">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream">
                {card.eyebrow}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-white">
                {card.title}
              </h2>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream group-hover:translate-x-1 transition-transform">
                <span>Explore</span>
                <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
