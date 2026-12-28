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

  const cards = [
    {
      title: 'Top Rated',
      subtitle: 'Highest rated customer picks',
      href: '/products?is_featured=true',
      bgImage: resolveBg(featuredProducts, 0),
    },
    {
      title: 'Bestselling Products',
      subtitle: 'Popular pieces across living and dining',
      href: '/products?is_best_selling=true',
      bgImage: resolveBg(bestSellingProducts, 1),
    },
    {
      title: 'Onsale Products',
      subtitle: 'Selected furniture at reduced prices',
      href: '/products?is_on_sale=true',
      bgImage: resolveBg(onSaleProducts, 2),
    },
  ];

  return (
    <section
      aria-label="Featured collections"
      className="livora-outer py-10 md:py-16"
    >
      <Container>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {cards.map((card) => (
            <Link
              key={card.title}
              href={card.href}
              className="group relative block aspect-[16/10] overflow-hidden rounded-[2px] border border-border bg-surface"
            >
              <img
                src={card.bgImage}
                alt={card.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className="h-full w-full object-cover transition-opacity duration-150 group-hover:opacity-90"
              />
              <div className="absolute top-5 left-5 right-5 text-left">
                <p className="text-[11px] font-normal text-white/95 drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                  {card.subtitle}
                </p>
                <h2 className="mt-1 font-serif text-[20px] font-bold leading-[1.2] text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {card.title}
                </h2>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
