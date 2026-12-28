'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCheck,
  faChevronRight,
  faCircleQuestion,
  faClock,
  faCopy,
  faEnvelope,
  faGlobe,
  faLocationDot,
  faPaperPlane,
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
import Container from '@/components/ui/Container';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-44 w-full rounded-[6px]" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-24 rounded-[6px]" />
          <Skeleton className="h-24 rounded-[6px]" />
          <Skeleton className="h-24 rounded-[6px]" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-[6px] lg:col-span-7" />
          <Skeleton className="h-96 rounded-[6px] lg:col-span-5" />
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

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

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
  const telHref = `tel:${siteConfig.phone.replace(/\s+/g, '')}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard unavailable — user can click mailto directly
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const errors = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (!name) errors.name = 'Please enter your name.';
    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!message) errors.message = 'Please write your message.';

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const mailSubject = subject
      ? `${subject} — Livora Enquiry`
      : 'Customer Enquiry — Livora';
    const mailBody = [
      `Name: ${name}`,
      `Email: ${email}`,
      subject ? `Product / Subject: ${subject}` : '',
      '',
      message,
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    setSubmitted(true);
    if (typeof window !== 'undefined') {
      window.location.href = `mailto:${siteConfig.email}?subject=${encodeURIComponent(
        mailSubject
      )}&body=${encodeURIComponent(mailBody)}`;
    }
  };

  return (
    <section className="livora-outer py-8 md:py-12">
      <Container className="space-y-8 md:space-y-10">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />

        {/* Editorial Contact Hero */}
        <div className="relative overflow-hidden rounded-[6px] border border-border bg-surface px-6 py-8 md:px-10 md:py-10">
          <svg
            viewBox="0 0 360 180"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -right-8 -bottom-8 h-[190px] w-[360px] opacity-85"
          >
            <path
              d="M60 180C125 84 225 40 360 56V180H60Z"
              fill="#E8D8BC"
              fillOpacity="0.45"
            />
            <path
              d="M140 180C196 108 268 78 360 96V180H140Z"
              fill="#0A2947"
              fillOpacity="0.08"
            />
          </svg>

          <div className="relative z-10 max-w-2xl space-y-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-[1.2px] text-muted">
              Get In Touch
            </p>
            <div className="space-y-2">
              <h1 className="font-serif text-[26px] sm:text-[32px] md:text-[36px] font-bold text-navy leading-[1.15]">
                We&apos;d Love to Hear From You
              </h1>
              <p className="text-[14px] text-body leading-[1.6]">
                Support 10am to 7pm. Reach out for wood finishes, dimensions,
                delivery timelines, or order questions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={mailtoHref}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] bg-navy px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150"
              >
                <FontAwesomeIcon icon={faEnvelope} className="h-3.5 w-3.5" />
                <span>Send Email</span>
              </a>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] border border-navy bg-white px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              )}

              <a
                href={telHref}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] border border-border bg-white px-5 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:border-navy transition-colors duration-150"
              >
                <FontAwesomeIcon icon={faPhone} className="h-3 w-3" />
                <span>Call Us</span>
              </a>
            </div>
          </div>
        </div>

        {error && (
          <ErrorState
            title="Live configuration unavailable"
            message={error}
            onRetry={handleRetry}
          />
        )}

        {/* 3 Quick Contact Detail Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-left">
          <a
            href={telHref}
            className="group flex items-center gap-3.5 rounded-[6px] border border-border bg-white p-5 hover:border-navy transition-colors duration-150"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8D8BC] bg-surface text-navy group-hover:bg-navy group-hover:border-navy group-hover:text-white transition-colors duration-150">
              <FontAwesomeIcon icon={faPhone} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted">
                Phone
              </p>
              <p className="mt-0.5 text-[14px] font-bold text-navy truncate">
                {siteConfig.phone}
              </p>
            </div>
            <FontAwesomeIcon
              icon={faChevronRight}
              className="h-3 w-3 shrink-0 text-muted group-hover:text-navy group-hover:translate-x-0.5 transition-all duration-150"
            />
          </a>

          <div className="group flex items-center gap-3.5 rounded-[6px] border border-border bg-white p-5 hover:border-navy transition-colors duration-150">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8D8BC] bg-surface text-navy">
              <FontAwesomeIcon icon={faEnvelope} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted">
                Email
              </p>
              <a
                href={mailtoHref}
                className="mt-0.5 block text-[14px] font-bold text-navy hover:underline truncate"
              >
                {siteConfig.email}
              </a>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              title={copiedEmail ? 'Copied!' : 'Copy email'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-navy hover:border-navy transition-colors duration-150 cursor-pointer"
            >
              <FontAwesomeIcon
                icon={copiedEmail ? faCheck : faCopy}
                className="h-3 w-3"
              />
            </button>
          </div>

          <div className="flex items-start gap-3.5 rounded-[6px] border border-border bg-white p-5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E8D8BC] bg-surface text-navy">
              <FontAwesomeIcon icon={faLocationDot} className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.6px] text-muted">
                Studio Address
              </p>
              <p className="mt-0.5 text-[13px] text-navy leading-[1.45]">
                {siteConfig.address}
              </p>
            </div>
          </div>
        </div>

        {/* 2-Column Inquiry Composer & Studio Sidebar */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start text-left">
          {/* Left: Enquiry Form (launches pre-filled email) */}
          <div className="lg:col-span-7 rounded-[6px] border border-border bg-white p-6 md:p-8 space-y-5">
            <div className="border-b border-border pb-4 space-y-1">
              <h2 className="font-serif text-[22px] font-bold text-navy leading-[1.2]">
                Send an Enquiry
              </h2>
              <p className="text-[13px] text-muted">
                Fill in your details below to compose a pre-filled email to our
                team. Include the product name or SKU for faster replies.
              </p>
            </div>

            {submitted && (
              <div
                role="status"
                className="flex items-start gap-3 rounded-[6px] border border-[#E8D8BC] bg-surface px-4 py-3 text-[13px] text-navy"
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy text-white mt-0.5">
                  <FontAwesomeIcon icon={faCheck} className="h-3 w-3" />
                </span>
                <div className="space-y-1">
                  <p className="font-medium">
                    Opening your email app with your message ready.
                  </p>
                  <p className="text-[12px] text-body">
                    Didn&apos;t open? Email us directly at{' '}
                    <a href={mailtoHref} className="font-medium text-navy underline">
                      {siteConfig.email}
                    </a>
                    .
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-name"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, name: e.target.value }));
                      if (formErrors.name) {
                        setFormErrors((prev) => ({ ...prev, name: '' }));
                      }
                    }}
                    placeholder="e.g. Aarav Sharma"
                    className={`h-11 w-full rounded-[6px] border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                      formErrors.name
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  {formErrors.name && (
                    <p className="text-[12px] font-medium text-navy">
                      {formErrors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-email"
                    className="block text-[13px] font-medium text-navy"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, email: e.target.value }));
                      if (formErrors.email) {
                        setFormErrors((prev) => ({ ...prev, email: '' }));
                      }
                    }}
                    placeholder="you@example.com"
                    className={`h-11 w-full rounded-[6px] border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:outline-none ${
                      formErrors.email
                        ? 'border-navy'
                        : 'border-border focus:border-navy'
                    }`}
                  />
                  {formErrors.email && (
                    <p className="text-[12px] font-medium text-navy">
                      {formErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-subject"
                  className="block text-[13px] font-medium text-navy"
                >
                  Product Name / Subject{' '}
                  <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, subject: e.target.value }))
                  }
                  placeholder="e.g. Dining table finish & delivery time"
                  className="h-11 w-full rounded-[6px] border border-border bg-white px-3.5 text-[14px] text-navy placeholder:text-muted focus:border-navy focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-message"
                  className="block text-[13px] font-medium text-navy"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, message: e.target.value }));
                    if (formErrors.message) {
                      setFormErrors((prev) => ({ ...prev, message: '' }));
                    }
                  }}
                  placeholder="Tell us how we can help..."
                  className={`w-full rounded-[6px] border bg-white px-3.5 py-3 text-[14px] text-navy placeholder:text-muted focus:outline-none resize-y ${
                    formErrors.message
                      ? 'border-navy'
                      : 'border-border focus:border-navy'
                  }`}
                />
                {formErrors.message && (
                  <p className="text-[12px] font-medium text-navy">
                    {formErrors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] bg-navy px-7 text-[12px] font-medium uppercase tracking-[0.5px] text-white hover:bg-navy-hover transition-colors duration-150 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faPaperPlane} className="h-3.5 w-3.5" />
                  <span>Compose Email</span>
                </button>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] border border-navy bg-white px-6 text-[12px] font-medium uppercase tracking-[0.5px] text-navy hover:bg-navy hover:text-white transition-colors duration-150"
                  >
                    <FontAwesomeIcon icon={faWhatsapp} className="h-4 w-4" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>
            </form>
          </div>

          {/* Right: Support Hours, Social, & Quick Help Stack */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-[6px] bg-navy p-6 text-white space-y-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 border border-[#E8D8BC]/60 text-[#E8D8BC]">
                  <FontAwesomeIcon icon={faClock} className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif text-[18px] font-bold leading-snug text-white">
                    Support Hours
                  </h2>
                  <p className="text-[12px] text-white/75">
                    We respond promptly during business hours
                  </p>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/15 pt-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="text-white/75">Monday – Sunday</span>
                  <span className="font-medium text-white">
                    10:00 AM – 7:00 PM
                  </span>
                </div>
                <p className="text-[12px] text-white/75 leading-[1.55] pt-1">
                  For finish availability and accurate delivery dates, share the
                  product name or SKU with your city pincode.
                </p>
              </div>
            </div>

            {socialLinks.length > 0 && (
              <div className="rounded-[6px] border border-border bg-white p-6 space-y-3.5">
                <h2 className="font-serif text-[17px] font-bold text-navy">
                  Connect With Us
                </h2>
                <div className="flex flex-wrap items-center gap-2.5">
                  {socialLinks.map((item) => (
                    <a
                      key={item._id || item.platform}
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.platform}
                      title={item.platform}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-2 text-[12px] font-medium text-navy hover:border-navy hover:bg-navy hover:text-white transition-colors duration-150"
                    >
                      <FontAwesomeIcon
                        icon={getSocialIcon(item.platform)}
                        className="h-3.5 w-3.5"
                      />
                      <span>{item.platform}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-[6px] border border-border bg-surface p-6 space-y-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8D8BC] bg-white text-navy">
                  <FontAwesomeIcon icon={faCircleQuestion} className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-serif text-[17px] font-bold text-navy leading-snug">
                    Looking for quick answers?
                  </h2>
                  <p className="text-[12px] text-muted">
                    Delivery, care, and 7-day return details
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/frequently-questions"
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.5px] text-navy hover:underline"
                >
                  <span>Visit FAQ</span>
                  <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" />
                </Link>
                <span className="text-border" aria-hidden="true">
                  /
                </span>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.5px] text-navy hover:underline"
                >
                  <span>Browse Products</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Location Map (when configured) */}
        {mapUrl && (
          <div className="overflow-hidden rounded-[6px] border border-border bg-white text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-6 py-4">
              <div className="flex items-center gap-2.5">
                <FontAwesomeIcon
                  icon={faLocationDot}
                  className="h-4 w-4 text-navy"
                />
                <h2 className="font-serif text-[18px] font-bold text-navy">
                  Find Our Studio
                </h2>
              </div>
              <p className="text-[12px] text-muted">{siteConfig.address}</p>
            </div>
            <iframe
              src={mapUrl}
              title="Livora Location Map"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-80 w-full border-0"
            />
          </div>
        )}
      </Container>
    </section>
  );
}
