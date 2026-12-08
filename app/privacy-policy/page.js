import Link from 'next/link';
import Breadcrumb from '@/components/ui/Breadcrumb';

export const metadata = {
  title: 'Privacy Policy',
  description:
    'Read how Livora collects, uses, and protects your account and wishlist information.',
};

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'When you register an account or update your profile on Livora, we store the details you provide—such as your name, email address, phone number, optional profile photo, and saved delivery addresses—along with the furniture items you add to your wishlist.',
  },
  {
    title: '2. How We Use Your Information',
    body: 'Your account details are used solely to authenticate your session, display your profile in My Dashboard, sync your saved wishlist across visits, and assist you when you reach out with a furniture enquiry.',
  },
  {
    title: '3. Local Storage & Session Tokens',
    body: 'Livora stores your authentication token (site_token) in browser local storage so you stay signed in between page loads. We do not use invasive third-party advertising trackers.',
  },
  {
    title: '4. Data Security',
    body: 'Account passwords are encrypted using strong hashing before storage, and authenticated endpoints validate your Bearer token on every request. You can update your profile or change your password anytime from your dashboard.',
  },
  {
    title: '5. Contact Regarding Privacy',
    body: 'If you have questions about your stored profile details or wish to request updates, please reach out to our team via the Contact Us page.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: 'Privacy Policy' }]} />

      <article className="rounded-2xl border border-sage bg-white p-7 sm:p-10 shadow-xs space-y-8">
        <header className="border-b border-sage pb-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
            Legal &amp; Privacy
          </p>
          <h1 className="font-serif text-3xl font-bold text-navy sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-navy/65">
            Effective for visitors and registered customers of Livora.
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
          Need assistance?{' '}
          <Link
            href="/contact-us"
            className="font-semibold text-brown hover:text-navy underline underline-offset-2"
          >
            Contact our team
          </Link>
          .
        </footer>
      </article>
    </div>
  );
}
