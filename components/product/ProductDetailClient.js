'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBan,
  faCheck,
  faEnvelope,
  faHeart as faHeartSolid,
  faShareNodes,
} from '@fortawesome/free-solid-svg-icons';
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { formatPrice, getProductPricing } from '@/lib/format';
import { useWishlist } from '@/context/WishlistContext';
import { useToast } from '@/components/ui/Toast';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ProductCard from '@/components/product/ProductCard';
import QuickViewModal from '@/components/product/QuickViewModal';
import ProductGallery from '@/components/product/ProductGallery';

function formatDescriptionText(raw = '') {
  if (!raw || typeof raw !== 'string') return '';
  // Strip HTML tags safely if rich-text markup is stored in backend string
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export default function ProductDetailClient({
  product,
  baseUrl = '',
  siteConfig,
  whatsappUrl = '',
  relatedProducts = [],
  relatedBaseUrl = '',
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
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const { displayPrice, originalPrice, discountPercent, hasDiscount } =
    getProductPricing(product);

  const isOutOfStock =
    product.in_stock === false ||
    (typeof product.stock === 'number' && product.stock <= 0);

  const wishlisted = isInWishlist(product._id);
  const isToggling = togglingIds.includes(String(product._id));

  // Build Breadcrumb: Home > Category > Sub Category > Product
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

  // Build Detail Tabs (only include tabs with actual data)
  const descriptionText = formatDescriptionText(
    product.long_description || product.description || product.short_description
  );

  const specRows = useMemo(() => {
    const rows = [];
    if (product.brand_id?.name) {
      rows.push({ label: 'Brand', value: product.brand_id.name });
    }
    if (product.material_id?.title) {
      rows.push({ label: 'Material', value: product.material_id.title });
    }
    if (product.dimension) {
      rows.push({ label: 'Dimensions', value: product.dimension });
    }
    if (product.sku) {
      rows.push({ label: 'SKU', value: product.sku });
    }
    if (product.code) {
      rows.push({ label: 'Product Code', value: product.code });
    }
    if (sizes.length > 0) {
      rows.push({ label: 'Available Sizes', value: sizes.join(', ') });
    }
    if (colours.length > 0) {
      rows.push({
        label: 'Available Colours',
        value: colours.map((c) => c.name).filter(Boolean).join(', '),
      });
    }
    return rows;
  }, [product, sizes, colours]);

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
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Product link copied to clipboard', 'success');
    } catch {
      showToast('Unable to copy link automatically', 'warning');
    }
  };

  const selectedColourObj = colours.find(
    (c) => String(c._id) === String(selectedColourId)
  );

  const enquiryMessage = [
    `Hello Livora Team,`,
    `I would like to enquire about "${product.name}"${product.sku ? ` (SKU: ${product.sku})` : ''}.`,
    selectedColourObj?.name ? `Preferred Colour: ${selectedColourObj.name}` : '',
    selectedSize ? `Preferred Size: ${selectedSize}` : '',
    `Price listed: ${formatPrice(displayPrice)}`,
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
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-12">
      <Breadcrumb items={breadcrumbItems} />

      {/* Main Two-Column Product Section */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        {/* Left: Image Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery
            productName={product.name}
            mainImage={product.image}
            images={product.images}
            baseUrl={baseUrl}
            hasDiscount={hasDiscount}
            discountPercent={discountPercent}
            isOutOfStock={isOutOfStock}
          />
        </div>

        {/* Right: Product Info */}
        <div className="lg:col-span-6 rounded-2xl border border-sage bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2 border-b border-sage/70 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brown">
              {product.parent_category_id?.name && (
                <span>{product.parent_category_id.name}</span>
              )}
              {product.brand_id?.name && (
                <>
                  <span className="text-sage">•</span>
                  <Link
                    href={`/products?brand_slug=${product.brand_id.slug}`}
                    className="text-navy/75 hover:text-brown transition-colors"
                  >
                    {product.brand_id.name}
                  </Link>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-navy/65 pt-1">
              {product.sku && (
                <span>
                  <strong className="text-navy">SKU:</strong> {product.sku}
                </span>
              )}
              {product.code && (
                <span>
                  <strong className="text-navy">Code:</strong> {product.code}
                </span>
              )}
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-bold text-brown">
                {formatPrice(displayPrice)}
              </span>
              {originalPrice !== null && (
                <span className="text-lg text-navy/45 line-through">
                  {formatPrice(originalPrice)}
                </span>
              )}
              {hasDiscount && discountPercent > 0 && (
                <span className="rounded-full bg-brown px-2.5 py-0.5 text-xs font-semibold text-white">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            <div>
              {isOutOfStock ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                  <FontAwesomeIcon icon={faBan} className="h-3 w-3" />
                  <span>Out of stock</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />
                  <span>In stock</span>
                </span>
              )}
            </div>
          </div>

          {product.short_description && (
            <p className="text-sm sm:text-base text-navy/80 leading-relaxed">
              {product.short_description}
            </p>
          )}

          {/* Variants & Attributes */}
          <div className="space-y-4 border-t border-sage/70 pt-5 text-sm">
            {colours.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy">
                  Colour:{' '}
                  <span className="font-normal text-brown">
                    {selectedColourObj?.name || 'Select'}
                  </span>
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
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
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'border-brown bg-brown/10 font-semibold text-brown ring-1 ring-brown'
                            : 'border-sage bg-cream-soft/50 text-navy hover:border-brown'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-navy/20 shrink-0"
                          style={{ backgroundColor: col.code || '#D3D3BE' }}
                        />
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {sizes.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy">
                  Size
                </p>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        aria-pressed={isSelected}
                        className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-navy bg-navy text-white'
                            : 'border-sage bg-white text-navy hover:border-brown hover:text-brown'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1 text-xs sm:text-sm">
              {product.material_id?.title && (
                <div className="rounded-lg bg-cream-soft/70 px-3.5 py-2.5 border border-sage/60">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">
                    Material
                  </dt>
                  <dd className="mt-0.5 font-medium text-navy">
                    {product.material_id.title}
                  </dd>
                </div>
              )}
              {product.dimension && (
                <div className="rounded-lg bg-cream-soft/70 px-3.5 py-2.5 border border-sage/60">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">
                    Dimensions
                  </dt>
                  <dd className="mt-0.5 font-medium text-navy">
                    {product.dimension}
                  </dd>
                </div>
              )}
              {product.estimated_delivery_days && (
                <div className="rounded-lg bg-cream-soft/70 px-3.5 py-2.5 border border-sage/60 sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-navy/60">
                    Estimated Delivery
                  </dt>
                  <dd className="mt-0.5 font-medium text-navy">
                    {product.estimated_delivery_days}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Action Buttons: Enquire, Wishlist, Share (No Cart / Buy Now) */}
          <div className="flex flex-wrap items-center gap-3 border-t border-sage/70 pt-5">
            <a
              href={whatsappEnquiryHref || mailtoHref}
              target={whatsappEnquiryHref ? '_blank' : undefined}
              rel={whatsappEnquiryHref ? 'noopener noreferrer' : undefined}
              className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-brown transition-colors"
            >
              <FontAwesomeIcon
                icon={whatsappEnquiryHref ? faWhatsapp : faEnvelope}
                className="h-4 w-4"
              />
              <span>Enquire</span>
            </a>

            {whatsappEnquiryHref && (
              <a
                href={mailtoHref}
                aria-label="Enquire via Email"
                title={`Email ${siteConfig?.email || ''}`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-sage bg-white px-4 py-3 text-sm font-semibold text-navy hover:border-brown hover:text-brown transition-colors"
              >
                <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
                <span className="hidden sm:inline">Email</span>
              </a>
            )}

            <button
              type="button"
              disabled={isToggling}
              onClick={() => toggleWishlist(product)}
              aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60 ${
                wishlisted
                  ? 'border-brown bg-brown/10 text-brown'
                  : 'border-sage bg-white text-navy hover:border-brown hover:text-brown'
              }`}
            >
              <FontAwesomeIcon
                icon={wishlisted ? faHeartSolid : faHeartRegular}
                className="h-4 w-4"
              />
              <span>{wishlisted ? 'Wishlisted' : 'Wishlist'}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product link"
              title="Copy link"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-sage bg-white px-4 py-3 text-sm font-semibold text-navy hover:border-brown hover:text-brown transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faShareNodes} className="h-4 w-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </section>

      {/* Details Tabs: Description / Specifications / Delivery Info */}
      {tabs.length > 0 && (
        <section
          aria-label="Product details"
          className="rounded-2xl border border-sage bg-white p-6 sm:p-8 shadow-xs"
        >
          <div
            role="tablist"
            aria-label="Product information tabs"
            className="flex flex-wrap gap-2 border-b border-sage pb-4 mb-6"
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
                  className={`rounded-lg px-5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-navy text-white'
                      : 'bg-cream-soft text-navy/80 hover:text-brown'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTabKey === 'description' && descriptionText && (
            <div className="prose prose-sm max-w-none text-navy/85 leading-relaxed whitespace-pre-line">
              {descriptionText}
            </div>
          )}

          {activeTabKey === 'specifications' && specRows.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-sage/70">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-sage/60">
                  {specRows.map((row) => (
                    <tr key={row.label} className="odd:bg-cream-soft/45">
                      <th className="w-1/3 px-4 py-3 font-semibold text-navy">
                        {row.label}
                      </th>
                      <td className="px-4 py-3 text-navy/80">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTabKey === 'delivery' && product.estimated_delivery_days && (
            <div className="space-y-3 text-sm text-navy/85 leading-relaxed">
              <p>
                <strong className="text-navy">Estimated Delivery Window:</strong>{' '}
                {product.estimated_delivery_days}
              </p>
              <p>
                All Livora furniture pieces are carefully inspected and packed in
                protective layers prior to dispatch. Reach out via the Enquire
                button above for pin-code availability or custom finish timelines.
              </p>
            </div>
          )}
        </section>
      )}

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section aria-label="Related products" className="space-y-6">
          <div className="flex items-end justify-between border-b border-sage pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
                You May Also Like
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-navy">
                Related Products
              </h2>
            </div>

            {product.parent_category_id?.slug && (
              <Link
                href={`/products?category_slug=${product.parent_category_id.slug}`}
                className="text-xs font-semibold uppercase tracking-wider text-brown hover:text-navy transition-colors"
              >
                View All
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                baseUrl={relatedBaseUrl || baseUrl}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      <QuickViewModal
        product={quickViewProduct}
        baseUrl={relatedBaseUrl || baseUrl}
        isOpen={Boolean(quickViewProduct)}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}
