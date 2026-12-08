import Link from 'next/link';
import Breadcrumb from '@/components/ui/Breadcrumb';

export const metadata = {
  title: 'Terms of Use',
  description:
    'Review the terms governing your use of the Livora furniture catalogue and customer account.',
};

const SECTIONS = [
  {
    title: '1. Catalogue Information & Pricing',
    body: 'Livora operates as a curated furniture showcase and product catalogue. Prices displayed in Indian Rupees (Rs.), material specifications, dimensions, and stock indicators are maintained to reflect current studio offerings and may be updated without prior notice.',
  },
  {
    title: '2. Product Enquiries & Availability',
    body: 'Using the Enquire button on any product detail page allows you to contact our team directly regarding finish availability, delivery timelines, and custom orders. Placing an item in your wishlist saves it for reference and does not reserve stock.',
  },
  {
    title: '3. Customer Accounts',
    body: 'You are responsible for keeping your login credentials confidential and ensuring that profile and address details you provide are accurate. Accounts found in violation of acceptable use may be suspended.',
  },
  {
    title: '4. Intellectual Property',
    body: 'All Livora branding, photography, product copy, and site design elements remain the property of Livora and respective partner makers and may not be reproduced commercially without permission.',
  },
  {
    title: '5. Updates to These Terms',
    body: 'We may revise these Terms of Use periodically to reflect updates to our catalogue or policies. Continued use of the website constitutes acceptance of the current terms.',
  },
];

export default function TermsOfUsePage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: 'Terms of Use' }]} />

      <article className="rounded-2xl border border-sage bg-white p-7 sm:p-10 shadow-xs space-y-8">
        <header className="border-b border-sage pb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Legal &amp; Terms
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">
            Terms of Use
          </h1>
          <p className="text-sm text-navy/65">
            Guidelines for browsing and using the Livora furniture catalogue.
          </p>
        </header>

        <div className="space-y-6">
          {SECTIONS.map((section) => (
            <section key={section.title} className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-navy">
                {section.title}
              </h2>
              <p className="text-sm sm:text-base text-navy/80 leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <footer className="border-t border-sage/70 pt-6 text-sm text-navy/75">
          Questions about our policies? Visit{' '}
          <Link
            href="/frequently-questions"
            className="font-semibold text-brown hover:text-navy underline underline-offset-2"
          >
            Frequently Asked Questions
          </Link>{' '}
          or{' '}
          <Link
            href="/contact-us"
            className="font-semibold text-brown hover:text-navy underline underline-offset-2"
          >
            Contact Us
          </Link>
          .
        </footer>
      </article>
    </div>
  );
}
