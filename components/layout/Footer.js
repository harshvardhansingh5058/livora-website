'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGlobe } from '@fortawesome/free-solid-svg-icons';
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
import {
  DEFAULT_SITE_CONFIG,
  fetchSiteConfigCached,
  fetchSocialLinksCached,
} from '@/lib/siteConfig';
import Container from '@/components/ui/Container';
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
      const [config, socials, productsRes] = await Promise.all([
        fetchSiteConfigCached(),
        fetchSocialLinksCached(),
        api
          .get('/products', { params: { is_featured: true, limit: 2 } })
          .catch(() => null),
      ]);

      if (!mounted) return;

      setSiteConfig(config);
      setSocialLinks(socials);

      if (productsRes?.data?._status) {
        const list = Array.isArray(productsRes.data._data)
          ? productsRes.data._data
          : [];
        setTopProducts(list.slice(0, 2));
        setProductBaseUrl(productsRes.data._baseUrl || '');
      }

      setLoadingProducts(false);
    }

    loadFooterData();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <footer className="livora-outer bg-white text-body border-t border-border mt-auto">
      <Container className="py-10 md:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Contact Us */}
          <div className="space-y-3 text-left">
            <h3 className="font-serif text-[16px] font-bold text-navy mb-3">
              Contact Us
            </h3>
            <ul className="space-y-2 text-[12px] text-body leading-[1.5]">
              <li>Address: {siteConfig.address}</li>
              <li>
                Phone:{' '}
                <a
                  href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
                  className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                >
                  {siteConfig.phone}
                </a>
              </li>
              <li>
                Email:{' '}
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                >
                  {siteConfig.email}
                </a>
              </li>
            </ul>

            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-2">
                {socialLinks.map((item) => (
                  <a
                    key={item._id || item.platform}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.platform}
                    title={item.platform}
                    className="nav-link-hover flex h-8 w-8 items-center justify-center rounded-full border border-border text-body hover:border-navy hover:text-navy transition-colors duration-150"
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
          <div className="text-left">
            <h3 className="font-serif text-[16px] font-bold text-navy mb-3">
              Information
            </h3>
            <ul className="space-y-2 text-[12px] text-body">
              <li>
                <Link href="/about-us" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/products" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/brands" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  Brands
                </Link>
              </li>
              <li>
                <Link
                  href="/frequently-questions"
                  className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                >
                  Frequently Questions
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: My Account */}
          <div className="text-left">
            <h3 className="font-serif text-[16px] font-bold text-navy mb-3">
              My Account
            </h3>
            <ul className="space-y-2 text-[12px] text-body">
              <li>
                <Link href="/my-dashboard" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  My Dashboard
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link href="/login-register" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
                  Login
                </Link>
              </li>
              <li>
                <Link
                  href="/login-register?tab=register"
                  className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
                >
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Top Rated Products */}
          <div className="text-left">
            <h3 className="font-serif text-[16px] font-bold text-navy mb-3">
              Top Rated Products
            </h3>

            {loadingProducts ? (
              <div className="space-y-3">
                {[0, 1].map((idx) => (
                  <div key={idx} className="flex items-center gap-3 pb-3 border-b border-border last:border-b-0">
                    <Skeleton className="h-14 w-16 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : topProducts.length > 0 ? (
              <div className="divide-y divide-border">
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
                      className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0 group"
                    >
                      <div className="h-14 w-16 shrink-0 overflow-hidden bg-white border border-border">
                        <img
                          src={imageUrl(productBaseUrl, product.image)}
                          alt={product.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = PLACEHOLDER_IMAGE;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] text-muted truncate">
                          {categoryName}
                        </p>
                        <p className="font-serif text-[13px] font-bold text-navy group-hover:underline truncate">
                          {product.name}
                        </p>
                        <div className="mt-0.5 flex items-baseline gap-2 text-[12px]">
                          {originalPrice !== null && (
                            <span className="text-muted line-through">
                              {formatPrice(originalPrice)}
                            </span>
                          )}
                          <span className="font-bold text-navy">
                            {formatPrice(displayPrice)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <p className="text-[12px] text-muted">No featured products yet.</p>
            )}
          </div>
        </div>
      </Container>

      {/* Bottom Divider, Centered Links & Copyright */}
      <div className="w-full border-t border-border">
        <Container className="py-5 text-center space-y-2.5">
          <div className="flex justify-center">
            <Logo size="sm" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-[12px] text-body">
            <Link href="/" className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150">
              Home
            </Link>
            <Link
              href="/privacy-policy"
              className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
            >
              Privacy Policy
            </Link>
            <Link
              href="/term-of-use"
              className="nav-link-hover inline-block hover:font-bold hover:text-navy transition-colors duration-150"
            >
              Terms Of Use
            </Link>
          </div>

          <p className="text-[12px] text-muted">
            Copyright &copy; {currentYear} {SITE_NAME}. All Rights Reserved.
          </p>
        </Container>
      </div>
    </footer>
  );
}
