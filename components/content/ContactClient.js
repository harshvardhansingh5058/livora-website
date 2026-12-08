'use client';

import { useState } from 'react';
import { fetchContactData } from '@/lib/contentApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

export function ContactPageSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-9 w-64" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <Skeleton className="h-56 md:col-span-5" />
          <Skeleton className="h-56 md:col-span-7" />
        </div>
      </Container>
    </section>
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
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />

      <div className="border-b border-border pb-5 space-y-2 text-left">
        <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
          Contact Us
        </h1>
        <p className="max-w-2xl text-[14px] text-body leading-[1.5]">
          Support 10am to 7pm. Reach us by phone, email, or WhatsApp.
        </p>
      </div>

      {error && (
        <ErrorState
          title="Live configuration unavailable"
          message={error}
          onRetry={handleRetry}
        />
      )}

      {/* Two-Column Layout */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start text-left">
        {/* Left: Plain Contact Details & Text Links */}
        <div className="md:col-span-5 space-y-6 rounded-[2px] border border-border bg-white p-6">
          <div className="space-y-1">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.5px] text-muted">
              Address
            </h2>
            <p className="text-[14px] text-navy leading-[1.5]">
              {siteConfig.address}
            </p>
          </div>

          <div className="space-y-1 border-t border-border pt-4">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.5px] text-muted">
              Phone
            </h2>
            <a
              href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}
              className="text-[14px] font-medium text-navy hover:underline"
            >
              {siteConfig.phone}
            </a>
          </div>

          <div className="space-y-1 border-t border-border pt-4">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.5px] text-muted">
              Email
            </h2>
            <a
              href={mailtoHref}
              className="text-[14px] font-medium text-navy hover:underline break-all"
            >
              {siteConfig.email}
            </a>
          </div>

          {socialLinks.length > 0 && (
            <div className="space-y-2 border-t border-border pt-4">
              <h2 className="text-[12px] font-medium uppercase tracking-[0.5px] text-muted">
                Social
              </h2>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {socialLinks.map((item) => (
                  <a
                    key={item._id || item.platform}
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-medium text-navy hover:underline"
                  >
                    {item.platform}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Direct Email / WhatsApp & Optional Map */}
        <div className="md:col-span-7 space-y-6">
          <div className="rounded-[2px] border border-border bg-white p-6 space-y-4">
            <h2 className="font-serif text-[20px] font-bold text-navy leading-[1.2]">
              Product and Delivery Enquiries
            </h2>
            <p className="text-[14px] text-body leading-[1.5]">
              Include the product name or SKU in your message for finish
              availability and delivery dates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center rounded-[2px] bg-navy px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                Send us an email
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-[2px] border border-navy bg-white px-[28px] py-[12px] text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {mapUrl && (
            <div className="overflow-hidden rounded-[2px] border border-border bg-white">
              <iframe
                src={mapUrl}
                title="Livora Location Map"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-72 w-full border-0"
              />
            </div>
          )}
        </div>
      </div>
      </Container>
    </section>
  );
}
