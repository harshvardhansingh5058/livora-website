'use client';

import { useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChevronLeft,
  faChevronRight,
  faHeart as faHeartSolid,
  faMinus,
  faPlus,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import {
  formatPrice,
  getProductPricing,
  getProductStockStatus,
} from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from '@/components/ui/Toast';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import ProductCard from '@/components/product/ProductCard';
import ProductGallery from '@/components/product/ProductGallery';
import AddToCartButton from '@/components/product/AddToCartButton';

const QuickViewModal = dynamic(
  () => import('@/components/product/QuickViewModal'),
  { ssr: false }
);

function formatDescriptionText(raw = '') {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function ProductRowCarousel({
  title,
  products = [],
  baseUrl = '',
  onQuickView,
}) {
  const trackRef = useRef(null);

  if (!products || products.length === 0) return null;

  const scrollByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.75, 280);
    el.scrollBy({
      left: direction === 'next' ? distance : -distance,
      behavior: 'smooth',
    });
  };

  return (
    <section aria-label={title} className="space-y-6 pt-4">
      <div className="flex items-center gap-4">
        <h2 className="font-serif text-[20px] font-bold text-navy shrink-0">
          {title}
        </h2>
        <div className="h-px flex-1 bg-border" />
        {products.length > 1 && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => scrollByCard('prev')}
              aria-label={`Scroll ${title} left`}
              className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-white text-body hover:border-navy hover:text-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronLeft} className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard('next')}
              aria-label={`Scroll ${title} right`}
              className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-border bg-white text-body hover:border-navy hover:text-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon icon={faChevronRight} className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((item) => (
          <div
            key={item._id}
            className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.667rem)] lg:w-[calc(20%-0.8rem)] shrink-0 snap-start"
          >
            <ProductCard
              product={item}
              baseUrl={baseUrl}
              onQuickView={(prod) => onQuickView?.(prod, baseUrl)}
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ProductDetailClient({
  product,
  baseUrl = '',
  siteConfig,
  whatsappUrl = '',
  relatedProducts = [],
  relatedBaseUrl = '',
  upsellProducts = [],
  upsellBaseUrl = '',
}) {
  const { isInWishlist, toggleWishlist, togglingIds } = useWishlist();
  const { showToast } = useToast();

  const colours = useMemo(() => {
    if (Array.isArray(product?.colour_ids) && product.colour_ids.length > 0) {
      return product.colour_ids.filter((c) => c && typeof c === 'object');
    }
    if (product?.colour_id && typeof product.colour_id === 'object') {
      return [product.colour_id];
    }
    return [];
  }, [product]);

  const sizes = useMemo(
    () => (Array.isArray(product?.sizes) ? product.sizes.filter(Boolean) : []),
    [product]
  );

  const [selectedColourId, setSelectedColourId] = useState(
    colours[0]?._id || null
  );
  const [selectedSize, setSelectedSize] = useState(sizes[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [quickViewState, setQuickViewState] = useState(null);

  const { displayPrice, originalPrice, discountPercent, hasDiscount } =
    getProductPricing(product);
  const stockStatus = getProductStockStatus(product);
  const isOutOfStock = stockStatus.isOutOfStock;
  const maxStock = stockStatus.stockCount;

  const wishlisted = isInWishlist(product._id);
  const isToggling = togglingIds.includes(String(product._id));

  const breadcrumbItems = useMemo(() => {
    const items = [];
    const cat = product?.parent_category_id;
    const sub = product?.sub_category_id;

    if (cat?.name && cat?.slug) {
      items.push({ label: cat.name, href: `/categories/${cat.slug}` });
    }
    if (sub?.name && sub?.slug && cat?.slug) {
      items.push({
        label: sub.name,
        href: `/categories/${cat.slug}/${sub.slug}`,
      });
    }
    items.push({ label: product.name });
    return items;
  }, [product]);

  const descriptionText = formatDescriptionText(
    product.long_description || product.description || product.short_description
  );

  const categoryLabel =
    product.sub_category_id?.name ||
    product.parent_category_id?.name ||
    '';
  const categoryHref =
    product.sub_category_id?.slug && product.parent_category_id?.slug
      ? `/categories/${product.parent_category_id.slug}/${product.sub_category_id.slug}`
      : product.parent_category_id?.slug
        ? `/categories/${product.parent_category_id.slug}`
        : '';

  const selectedColourObj = colours.find(
    (c) => String(c._id) === String(selectedColourId)
  );

  const specRows = useMemo(() => {
    const rows = [];
    if (product.code || product.sku) {
      rows.push({
        label: product.code ? 'Code' : 'SKU',
        value: product.code || product.sku,
      });
    }
    if (product.dimension) {
      rows.push({ label: 'Dimension', value: product.dimension });
    }
    if (product.estimated_delivery_days) {
      rows.push({
        label: 'Estimate Delivery Days',
        value: product.estimated_delivery_days,
      });
    }
    if (categoryLabel) {
      rows.push({ label: 'Category', value: categoryLabel, href: categoryHref });
    }
    if (colours.length > 0) {
      rows.push({
        label: 'Color',
        value:
          selectedColourObj?.name ||
          colours.map((c) => c.name).filter(Boolean).join(', '),
      });
    }
    if (product.material_id?.title) {
      rows.push({ label: 'Material', value: product.material_id.title });
    }
    if (product.brand_id?.name) {
      rows.push({
        label: 'Brand',
        value: product.brand_id.name,
        href: product.brand_id.slug ? `/brands/${product.brand_id.slug}` : '',
      });
    }
    if (sizes.length > 0) {
      rows.push({ label: 'Sizes', value: sizes.join(', ') });
    }
    rows.push({
      label: 'Availability',
      value: isOutOfStock ? 'Out of stock' : 'In stock',
    });
    return rows;
  }, [
    product,
    categoryLabel,
    categoryHref,
    colours,
    selectedColourObj,
    sizes,
    isOutOfStock,
  ]);

  const tabs = useMemo(() => {
    const list = [];
    if (descriptionText) {
      list.push({ key: 'description', label: 'Description' });
    }
    if (specRows.length > 0) {
      list.push({ key: 'specifications', label: 'Specifications' });
    }
    if (product.estimated_delivery_days) {
      list.push({ key: 'delivery', label: 'Delivery Info' });
    }
    return list;
  }, [descriptionText, specRows.length, product.estimated_delivery_days]);

  const [activeTabKey, setActiveTabKey] = useState(tabs[0]?.key || '');

  const handleShare = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Link copied', 'success');
    } catch {
      showToast('Unable to copy link', 'info');
    }
  };

  const enquiryMessage = [
    'Hello Livora,',
    `I would like to enquire about "${product.name}"${product.sku ? ` (SKU: ${product.sku})` : ''}.`,
    selectedColourObj?.name ? `Colour: ${selectedColourObj.name}` : '',
    selectedSize ? `Size: ${selectedSize}` : '',
    `Price: ${formatPrice(displayPrice)}`,
  ]
    .filter(Boolean)
    .join('\n');

  const mailtoHref = `mailto:${siteConfig?.email || 'hello@livora.in'}?subject=${encodeURIComponent(
    `Enquiry: ${product.name}`
  )}&body=${encodeURIComponent(enquiryMessage)}`;

  const whatsappEnquiryHref = whatsappUrl
    ? `${whatsappUrl}${whatsappUrl.includes('?') ? '&' : '?'}text=${encodeURIComponent(
        enquiryMessage
      )}`
    : '';

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-10">
        {/* Centered Title & Breadcrumb (matching screenshot header) */}
        <header className="border-b border-border pb-6 text-center space-y-1.5">
          <h1 className="font-serif text-[26px] md:text-[32px] font-bold text-navy leading-[1.2]">
            {product.name}
          </h1>
          <Breadcrumb items={breadcrumbItems} centered />
        </header>

        {/* Two-Column Product Detail */}
        <section
          aria-label="Product overview"
          className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
        >
          <div className="lg:col-span-6">
            <ProductGallery
              productName={product.name}
              mainImage={product.image}
              images={product.images}
              baseUrl={baseUrl}
              isOutOfStock={isOutOfStock}
            />
          </div>

          <div className="lg:col-span-6 space-y-4 text-left">
            {/* Title & Price */}
            <div className="space-y-2">
              <h2 className="font-serif text-[20px] md:text-[22px] font-bold text-navy leading-[1.3]">
                {product.name}
              </h2>

              <div className="flex flex-wrap items-baseline gap-2.5">
                {originalPrice !== null && (
                  <span className="text-[14px] text-muted line-through">
                    {formatPrice(originalPrice)}
                  </span>
                )}
                <span className="text-[18px] font-bold text-navy">
                  {formatPrice(displayPrice)}
                </span>
                {hasDiscount && discountPercent > 0 && (
                  <span className="text-[12px] font-medium text-navy">
                    {discountPercent}% off
                  </span>
                )}
                <span
                  className={`inline-flex items-center rounded-[2px] border px-2 py-0.5 text-[11px] font-semibold ${
                    stockStatus.tone === 'out'
                      ? 'border-[#b91c1c]/30 bg-[#fef2f2] text-[#b91c1c]'
                      : stockStatus.tone === 'low'
                        ? 'border-[#8C6239]/40 bg-[#FAF6EE] text-[#8C6239]'
                        : 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                  }`}
                >
                  {stockStatus.label}
                </span>
              </div>
            </div>

            {product.short_description && (
              <p className="border-b border-border pb-4 text-[13px] text-body leading-[1.6]">
                {product.short_description}
              </p>
            )}

            {/* Variant Selectors when multiple options exist */}
            {(colours.length > 0 || sizes.length > 0) && (
              <div className="space-y-3">
                {colours.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[12px] font-medium text-navy">
                      Color:
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {colours.map((col, idx) => {
                        const isSelected =
                          String(col._id) === String(selectedColourId);
                        return (
                          <button
                            key={col._id || idx}
                            type="button"
                            onClick={() => setSelectedColourId(col._id)}
                            title={col.name}
                            aria-label={`Colour ${col.name}`}
                            aria-pressed={isSelected}
                            className={`h-5 w-5 rounded-full border border-border-tab transition-opacity duration-150 cursor-pointer ${
                              isSelected
                                ? 'ring-2 ring-navy ring-offset-2'
                                : 'hover:opacity-80'
                            }`}
                            style={{ backgroundColor: col.code || '#0A2947' }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {sizes.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] font-medium text-navy mr-1">
                      Size:
                    </span>
                    {sizes.map((size) => {
                      const isSelected = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          aria-pressed={isSelected}
                          className={`h-8 rounded-[2px] border px-3 text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                            isSelected
                              ? 'border-navy bg-navy text-white'
                              : 'border-border bg-white text-navy hover:border-navy'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Primary Action Button + Secondary Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <div className="inline-flex h-10 items-center rounded-[2px] border border-border bg-white">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-full w-9 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FontAwesomeIcon icon={faMinus} className="h-3 w-3" />
                </button>
                <span className="w-9 text-center text-[13px] font-medium text-navy tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={
                    isOutOfStock ||
                    (maxStock !== null && quantity >= maxStock)
                  }
                  onClick={() =>
                    setQuantity((q) =>
                      maxStock !== null ? Math.min(maxStock, q + 1) : q + 1
                    )
                  }
                  aria-label="Increase quantity"
                  className="inline-flex h-full w-9 items-center justify-center text-navy hover:bg-surface transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <FontAwesomeIcon icon={faPlus} className="h-3 w-3" />
                </button>
              </div>

              {!isOutOfStock && maxStock !== null && quantity >= maxStock && (
                <span className="text-[12px] font-medium text-[#8C6239]">
                  Only {maxStock} available
                </span>
              )}

              <AddToCartButton
                product={product}
                baseUrl={baseUrl}
                quantity={quantity}
                colour={selectedColourObj?.name || ''}
                size={selectedSize}
                className="min-w-[170px] inline-flex h-10 items-center justify-center rounded-[2px] bg-navy px-6 text-[12px] font-medium text-white hover:bg-navy-hover cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              />

              <button
                type="button"
                disabled={isToggling}
                onClick={() => toggleWishlist(product)}
                aria-label={
                  wishlisted ? 'Remove from wishlist' : 'Add to wishlist'
                }
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[2px] border border-border bg-white px-4 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer disabled:opacity-60"
              >
                <FontAwesomeIcon
                  icon={wishlisted ? faHeartSolid : faHeartRegular}
                  className="h-3.5 w-3.5"
                />
                <span>{wishlisted ? 'In Wishlist' : 'Wishlist'}</span>
              </button>

              <a
                href={whatsappEnquiryHref || mailtoHref}
                target={whatsappEnquiryHref ? '_blank' : undefined}
                rel={whatsappEnquiryHref ? 'noopener noreferrer' : undefined}
                className="inline-flex h-10 items-center justify-center rounded-[2px] border border-navy bg-white px-5 text-[12px] font-medium text-navy hover:bg-navy hover:text-white transition-colors duration-150"
              >
                Enquire
              </a>

              {whatsappEnquiryHref && (
                <a
                  href={mailtoHref}
                  aria-label="Enquire via Email"
                  className="inline-flex h-10 items-center justify-center rounded-[2px] border border-border bg-white px-4 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150"
                >
                  Email
                </a>
              )}

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share product link"
                className="inline-flex h-10 items-center justify-center rounded-[2px] border border-border bg-white px-4 text-[12px] font-medium text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
              >
                Share
              </button>
            </div>

            {/* Plain Key-Value Specification Lines (matching screenshot) */}
            {specRows.length > 0 && (
              <dl className="space-y-1.5 pt-2 text-[12px] leading-[1.6]">
                {specRows.map((row) => (
                  <div key={row.label} className="flex flex-wrap gap-1.5">
                    <dt className="font-medium text-navy">{row.label}:</dt>
                    <dd className="text-body">
                      {row.href ? (
                        <Link
                          href={row.href}
                          className="nav-link-hover inline-block hover:font-bold hover:text-navy hover:underline"
                        >
                          {row.value}
                        </Link>
                      ) : (
                        row.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        {/* Description / Specifications / Delivery Section */}
        {tabs.length > 0 && (
          <section aria-label="Product details" className="pt-2">
            <div
              role="tablist"
              aria-label="Product information tabs"
              className="flex flex-wrap gap-6 border-b border-border mb-5"
            >
              {tabs.map((tab) => {
                const isActive = tab.key === activeTabKey;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTabKey(tab.key)}
                    className={`pb-3 font-serif text-[16px] font-bold border-b-2 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'border-navy text-navy'
                        : 'border-transparent text-muted hover:text-navy'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {activeTabKey === 'description' && descriptionText && (
              <div className="text-[13px] text-body leading-[1.7] whitespace-pre-line text-left">
                {descriptionText}
              </div>
            )}

            {activeTabKey === 'specifications' && specRows.length > 0 && (
              <div className="max-w-2xl border-y border-border">
                <table className="w-full text-left text-[13px]">
                  <tbody className="divide-y divide-border">
                    {specRows.map((row) => (
                      <tr key={row.label}>
                        <th className="w-1/3 py-2.5 pr-4 font-medium text-muted">
                          {row.label}
                        </th>
                        <td className="py-2.5 text-navy">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTabKey === 'delivery' && product.estimated_delivery_days && (
              <div className="space-y-2.5 text-[13px] text-body leading-[1.7] text-left">
                <p>
                  <span className="font-bold text-navy">
                    Estimated Delivery:
                  </span>{' '}
                  {product.estimated_delivery_days}
                </p>
                <p>
                  Free delivery across India. 7-day returns on unused items in
                  original packaging.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Related Products (5-column carousel with thin line & arrows) */}
        <ProductRowCarousel
          title="Related Products"
          products={relatedProducts}
          baseUrl={relatedBaseUrl || baseUrl}
          onQuickView={(prod, url) =>
            setQuickViewState({ product: prod, baseUrl: url })
          }
        />

        {/* Upsell Products (5-column carousel with thin line & arrows) */}
        <ProductRowCarousel
          title="Upsell Products"
          products={upsellProducts}
          baseUrl={upsellBaseUrl || baseUrl}
          onQuickView={(prod, url) =>
            setQuickViewState({ product: prod, baseUrl: url })
          }
        />

        {quickViewState?.product && (
          <QuickViewModal
            product={quickViewState.product}
            baseUrl={quickViewState.baseUrl}
            isOpen={Boolean(quickViewState.product)}
            onClose={() => setQuickViewState(null)}
          />
        )}
      </Container>
    </section>
  );
}
