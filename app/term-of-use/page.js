import Link from 'next/link';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';

export const metadata = {
  title: 'Terms of Use',
  description: 'Terms governing the use of the Livora furniture catalogue and account.',
  alternates: {
    canonical: '/term-of-use',
  },
};

const SECTIONS = [
  {
    title: '1. Catalogue and Pricing',
    body: 'Livora operates as an online furniture catalogue. Listed prices in Indian Rupees (Rs.), material details, dimensions, and stock status may be updated without notice.',
  },
  {
    title: '2. Product Enquiries',
    body: 'The Enquire button on product pages opens email or WhatsApp to contact our team regarding stock, finishes, and delivery timelines. Adding items to your wishlist does not reserve stock.',
  },
  {
    title: '3. Customer Accounts',
    body: 'You are responsible for keeping your password private and keeping your profile and address information accurate.',
  },
  {
    title: '4. Intellectual Property',
    body: 'Livora branding, product images, and written content belong to Livora and partner makers and may not be reused commercially without permission.',
  },
  {
    title: '5. Updates',
    body: 'These Terms of Use may be updated as the catalogue changes.',
  },
];

export default function TermsOfUsePage() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Breadcrumb items={[{ label: 'Terms of Use' }]} />

      <article className="max-w-[760px] rounded-[2px] border border-border bg-white p-6 md:p-8 space-y-6 text-left">
        <header className="border-b border-border pb-5 space-y-2">
          <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
            Terms of Use
          </h1>
          <p className="text-[13px] text-muted">
            Terms for browsing and using the Livora website.
          </p>
        </header>

        <div className="space-y-6">
          {SECTIONS.map((section) => (
            <section key={section.title} className="space-y-1.5">
              <h2 className="font-serif text-[16px] font-bold text-navy">
                {section.title}
              </h2>
              <p className="text-[14px] text-body leading-[1.5]">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <footer className="border-t border-border pt-5 text-[13px] text-body">
          See also{' '}
          <Link
            href="/frequently-questions"
            className="font-medium text-navy hover:underline"
          >
            Frequently Asked Questions
          </Link>{' '}
          and{' '}
          <Link href="/contact-us" className="font-medium text-navy hover:underline">
            Contact Us
          </Link>
          .
        </footer>
      </article>
      </Container>
    </section>
  );
}
