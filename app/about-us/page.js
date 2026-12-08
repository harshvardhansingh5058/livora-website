import { Suspense } from 'react';
import { fetchAboutData } from '@/lib/contentApi';
import AboutClient, {
  AboutPageSkeleton,
} from '@/components/content/AboutClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us',
  description:
    'Learn about Livora’s handcrafted wooden furniture, craftsmanship standards, and customer stories.',
  alternates: {
    canonical: '/about-us',
  },
};

async function AboutContent() {
  const {
    whyChooseUs,
    whyBaseUrl,
    testimonials,
    testimonialBaseUrl,
    error,
  } = await fetchAboutData();

  return (
    <AboutClient
      initialWhyChooseUs={whyChooseUs}
      initialWhyBaseUrl={whyBaseUrl}
      initialTestimonials={testimonials}
      initialTestimonialBaseUrl={testimonialBaseUrl}
      initialError={error}
    />
  );
}

export default function AboutUsPage() {
  return (
    <Suspense fallback={<AboutPageSkeleton />}>
      <AboutContent />
    </Suspense>
  );
}
