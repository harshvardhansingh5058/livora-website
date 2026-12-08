'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEnvelope,
  faGlobe,
  faLocationDot,
  faPhone,
} from '@fortawesome/free-solid-svg-icons';
import {
  faFacebookF,
  faInstagram,
  faLinkedinIn,
  faPinterestP,
  faWhatsapp,
  faXTwitter,
  faYoutube,
} from '@fortawesome/free-brands-svg-icons';
import api from '@/lib/api';
import { imageUrl, PLACEHOLDER_IMAGE } from '@/lib/image';
import { formatPrice, getProductPricing } from '@/lib/format';
import { DEFAULT_SITE_CONFIG, normalizeConfiguration } from '@/lib/siteConfig';
import Logo from '@/components/layout/Logo';
import { Skeleton } from '@/components/ui/Skeleton';

const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || 'Livora';

function getSocialIcon(platform = '') {
  const key = platform.toLowerCase();
  if (key.includes('facebook')) return faFacebookF;
  if (key.includes('instagram')) return faInstagram;
  if (key.includes('twitter') || key === 'x') return faXTwitter;
  if (key.includes('youtube')) return faYoutube;
  if (key.includes('pinterest')) return faPinterestP;
  if (key.includes('linkedin')) return faLinkedinIn;
  if (key.includes('whatsapp')) return faWhatsapp;
  return faGlobe;
}

export default function Footer() {
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [socialLinks, setSocialLinks] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [productBaseUrl, setProductBaseUrl] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadFooterData() {
      const [configRes, socialRes, productsRes] = await Promise.allSettled([
        api.get('/configuration'),
        api.get('/social-links'),
        api.get('/products', { params: { is_featured: true, limit: 2 } }),
      ]);

      if (!mounted) return;

      if (configRes.status === 'fulfilled' && configRes.value?.data?._status) {
        setSiteConfig(normalizeConfiguration(configRes.value.data._data));
      }

      if (socialRes.status === 'fulfilled' && Array.isArray(socialRes.value?.data?._data)) {
        setSocialLinks(
          socialRes.value.data._data.filter((item) => item?.link && /^https?:\/\//i.test(item.link))
        );
      }

      if (productsRes.status === 'fulfilled' && productsRes.value?.data?._status) {
        const list = Array.isArray(productsRes.value.data._data)
          ? productsRes.value.data._data
          : [];
        setTopProducts(list.slice(0, 2));
        setProductBaseUrl(productsRes.value.data._baseUrl || '');
      }

      setLoadingProducts(false);
    }

    loadFooterData();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <footer className="bg-navy text-white border-t-4 border-brown mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Contact Us & Social Links */}
          <div className="space-y-4">
            <Logo inverted />
            <p className="text-sm text-white/75 leading-relaxed">
              Handcrafted wooden furniture designed to bring timeless warmth and modern
              utility to your living spaces.
            </p>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li className="flex items-start gap-2.5">
                <FontAwesomeIcon
                  icon={faLocationDot}
                  className="mt-1 h-3.5 w-3.5 shrink-0 text-cream"
                />
                <span>{siteConfig.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <FontAwesomeIcon
                  icon={faPhone}
                  className="h-3.5 w-3.5 shrink-0 text-cream"
                />
                <a
                  href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                  className="hover:text-cream transition-colors"
                >
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <FontAwesomeIcon
                  icon={faEnvelope}
                  className="h-3.5 w-3.5 shrink-0 text-cream"
                />
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="hover:text-cream transition-colors"
                >
                  {siteConfig.email}
                </a>
              </li>
            </ul>

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {socialLinks.map((item) => (
                  <a
                    key={item._id || item.platform}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.platform}
                    title={item.platform}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:border-cream hover:bg-brown hover:text-white transition-colors"
                  >
                    <FontAwesomeIcon
                      icon={getSocialIcon(item.platform)}
                      className="h-3.5 w-3.5"
                    />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Information */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-cream mb-4">
              Information
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/about-us" className="hover:text-cream transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-cream transition-colors">
                  Explore Catalogue
                </Link>
              </li>
              <li>
                <Link
                  href="/frequently-questions"
                  className="hover:text-cream transition-colors"
                >
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-cream transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: My Account */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-cream mb-4">
              My Account
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link href="/my-dashboard" className="hover:text-cream transition-colors">
                  My Dashboard
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-cream transition-colors">
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link href="/login-register" className="hover:text-cream transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link
                  href="/login-register?tab=register"
                  className="hover:text-cream transition-colors"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Top Rated Products */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-cream mb-4">
              Top Rated Products
            </h3>

            {loadingProducts ? (
              <div className="space-y-3">
                {[0, 1].map((idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-2.5"
                  >
                    <Skeleton className="h-14 w-16 shrink-0 rounded bg-white/15" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-2/3 bg-white/15" />
                      <Skeleton className="h-3 w-1/2 bg-white/15" />
                    </div>
                  </div>
                ))}
              </div>
            ) : topProducts.length > 0 ? (
              <div className="space-y-3">
                {topProducts.map((product) => {
                  const { displayPrice, originalPrice } = getProductPricing(product);
                  const categoryName =
                    product.sub_category_id?.name ||
                    product.parent_category_id?.name ||
                    'Furniture';

                  return (
                    <Link
                      key={product._id}
                      href={
                        product.slug
                          ? `/product-details/${product.slug}`
                          : '/products'
                      }
                      className="flex items-center gap-3 rounded-lg border border-white/15 bg-white/5 p-2.5 hover:border-cream/50 hover:bg-white/10 transition-colors group"
                    >
                      <div className="h-14 w-16 shrink-0 overflow-hidden rounded bg-cream-soft">
                        <img
                          src={imageUrl(productBaseUrl, product.image)}
                          alt={product.name}
                          onError={(e) => {
                            e.currentTarget.src = PLACEHOLDER_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] uppercase tracking-wider text-white/60 truncate">
                          {categoryName}
                        </p>
                        <p className="font-serif text-sm font-semibold text-white group-hover:text-cream transition-colors truncate">
                          {product.name}
                        </p>
                        <div className="mt-0.5 flex items-baseline gap-2 text-xs">
                          <span className="font-semibold text-cream">
                            {formatPrice(displayPrice)}
                          </span>
                          {originalPrice !== null && (
                            <span className="text-white/50 line-through">
                              {formatPrice(originalPrice)}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-white/65">
                Featured pieces will appear here once products are published.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/15 bg-navy-dark">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/70 sm:flex-row sm:px-6 lg:px-8">
          <p>
            &copy; {currentYear} {SITE_NAME}. All Rights Reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-cream transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/25" aria-hidden="true">|</span>
            <Link href="/term-of-use" className="hover:text-cream transition-colors">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
