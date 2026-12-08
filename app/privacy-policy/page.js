import Link from 'next/link';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How Livora stores and uses customer account and wishlist data.',
  alternates: {
    canonical: '/privacy-policy',
  },
};

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'When you create an account or update your profile on Livora, we store your name, email address, phone number, optional profile photo, saved addresses, and wishlist items.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Account information is used to sign you in, display your dashboard profile, keep your wishlist synced across sessions, and respond to product enquiries.',
  },
  {
    title: '3. Browser Storage',
    body: 'Livora stores your session token (site_token) in local storage to keep you signed in between visits.',
  },
  {
    title: '4. Security',
    body: 'Passwords are hashed before storage and authenticated routes verify your Bearer token on each request. You can update your profile or password in My Dashboard.',
  },
  {
    title: '5. Contact',
    body: 'For privacy questions or account updates, please reach out through our Contact Us page.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Breadcrumb items={[{ label: 'Privacy Policy' }]} />

      <article className="max-w-[760px] rounded-[2px] border border-border bg-white p-6 md:p-8 space-y-6 text-left">
        <header className="border-b border-border pb-5 space-y-2">
          <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
            Privacy Policy
          </h1>
          <p className="text-[13px] text-muted">
            Applies to visitors and registered customers of Livora.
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
          Questions?{' '}
          <Link href="/contact-us" className="font-medium text-navy hover:underline">
            Contact our team
          </Link>
          .
        </footer>
      </article>
      </Container>
    </section>
  );
}
