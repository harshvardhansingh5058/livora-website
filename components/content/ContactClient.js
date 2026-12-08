'use client';

import { useState } from 'react';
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
import { fetchContactData } from '@/lib/contentApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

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

export function ContactPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <Skeleton className="h-5 w-44" />
      <Skeleton className="h-10 w-64" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[0, 1, 2].map((idx) => (
          <Skeleton key={idx} className="h-44 w-full rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-48 w-full rounded-2xl" />
    </div>
  );
}

export default function ContactClient({
  initialSiteConfig,
  initialSocialLinks = [],
  initialWhatsappUrl = '',
  initialMapUrl = '',
  initialError = '',
}) {
  const [siteConfig, setSiteConfig] = useState(initialSiteConfig);
  const [socialLinks, setSocialLinks] = useState(initialSocialLinks);
  const [whatsappUrl, setWhatsappUrl] = useState(initialWhatsappUrl);
  const [mapUrl, setMapUrl] = useState(initialMapUrl);
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);

  const handleRetry = async () => {
    setLoading(true);
    const result = await fetchContactData();
    setSiteConfig(result.siteConfig);
    setSocialLinks(result.socialLinks);
    setWhatsappUrl(result.whatsappUrl);
    setMapUrl(result.mapUrl);
    setError(result.error);
    setLoading(false);
  };

  if (loading) {
    return <ContactPageSkeleton />;
  }

  const mailtoHref = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
    'Customer Enquiry — Livora'
  )}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumb items={[{ label: 'Contact Us' }]} />

      <div className="border-b border-sage pb-6 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          Get in Touch
        </p>
        <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">
          Contact Us
        </h1>
        <p className="max-w-2xl text-sm sm:text-base text-navy/75 leading-relaxed">
          Have a question about dimensions, timber finishes, or availability?
          Reach our Livora studio team directly by phone, email, or WhatsApp.
        </p>
      </div>

      {error && (
        <ErrorState
          title="Live configuration unavailable"
          message={error}
          onRetry={handleRetry}
        />
      )}

      {/* Contact Info Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-sage bg-white p-6 shadow-xs space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-brown">
            <FontAwesomeIcon icon={faLocationDot} className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-bold text-navy">
            Studio Address
          </h2>
          <p className="text-sm text-navy/80 leading-relaxed">
            {siteConfig.address}
          </p>
        </div>

        <div className="rounded-2xl border border-sage bg-white p-6 shadow-xs space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-brown">
            <FontAwesomeIcon icon={faPhone} className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-bold text-navy">Phone</h2>
          <p className="text-sm text-navy/70">
            Speak with our furniture specialists during studio hours.
          </p>
          <a
            href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
            className="inline-block text-sm font-semibold text-brown hover:text-navy underline underline-offset-4 transition-colors"
          >
            {siteConfig.phone}
          </a>
        </div>

        <div className="rounded-2xl border border-sage bg-white p-6 shadow-xs space-y-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-brown">
            <FontAwesomeIcon icon={faEnvelope} className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-xl font-bold text-navy">Email</h2>
          <p className="text-sm text-navy/70">
            Send product questions or custom finish requests anytime.
          </p>
          <a
            href={mailtoHref}
            className="inline-block text-sm font-semibold text-brown hover:text-navy underline underline-offset-4 break-all transition-colors"
          >
            {siteConfig.email}
          </a>
        </div>
      </div>

      {/* Direct Action Banner (No fake form) */}
      <section className="rounded-2xl border border-navy/15 bg-navy text-white p-8 sm:p-10 shadow-sm">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              Need assistance choosing a piece?
            </h2>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Write directly to our team and share the product name or dimensions
              you are looking for.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 rounded-lg bg-brown px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:bg-cream hover:text-navy transition-colors"
            >
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
              <span>Send us an email</span>
            </a>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold uppercase tracking-wider text-white hover:border-cream hover:text-cream transition-colors"
              >
                <FontAwesomeIcon icon={faWhatsapp} className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>

        {socialLinks.length > 0 && (
          <div className="mt-8 border-t border-white/15 pt-6 flex flex-wrap items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-cream mr-2">
              Follow Livora:
            </span>
            {socialLinks.map((item) => (
              <a
                key={item._id || item.platform}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.platform}
                title={item.platform}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:border-cream hover:bg-brown transition-colors"
              >
                <FontAwesomeIcon
                  icon={getSocialIcon(item.platform)}
                  className="h-3.5 w-3.5"
                />
                <span>{item.platform}</span>
              </a>
            ))}
          </div>
        )}
      </section>

      {/* Embedded Map only when configuration provides a map URL */}
      {mapUrl && (
        <section
          aria-label="Studio location map"
          className="overflow-hidden rounded-2xl border border-sage bg-white shadow-xs"
        >
          <iframe
            src={mapUrl}
            title="Livora Location Map"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-80 w-full border-0"
          />
        </section>
      )}
    </div>
  );
}
