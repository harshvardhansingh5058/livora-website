import { Suspense } from 'react';
import { fetchContactData } from '@/lib/contentApi';
import ContactClient, {
  ContactPageSkeleton,
} from '@/components/content/ContactClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us',
  description:
    'Get in touch with Livora by phone, email, or WhatsApp for furniture enquiries and studio directions.',
  alternates: {
    canonical: '/contact-us',
  },
};

async function ContactContent() {
  const { siteConfig, socialLinks, whatsappUrl, mapUrl, error } =
    await fetchContactData();

  return (
    <ContactClient
      initialSiteConfig={siteConfig}
      initialSocialLinks={socialLinks}
      initialWhatsappUrl={whatsappUrl}
      initialMapUrl={mapUrl}
      initialError={error}
    />
  );
}

export default function ContactUsPage() {
  return (
    <Suspense fallback={<ContactPageSkeleton />}>
      <ContactContent />
    </Suspense>
  );
}
