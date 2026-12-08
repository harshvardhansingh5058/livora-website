import { Suspense } from 'react';
import { fetchFaqsData } from '@/lib/contentApi';
import FaqClient, { FaqPageSkeleton } from '@/components/content/FaqClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Find answers about Livora furniture craftsmanship, materials, delivery estimates, and care.',
  alternates: {
    canonical: '/frequently-questions',
  },
};

async function FaqContent({ searchParams }) {
  const resolved = await searchParams;
  const rawCat = resolved?.category;
  const category = Array.isArray(rawCat) ? rawCat[0] || '' : rawCat || '';

  const { faqs, categories, error } = await fetchFaqsData(category);

  return (
    <FaqClient
      initialFaqs={faqs}
      initialCategories={categories}
      initialError={error}
    />
  );
}

export default function FrequentlyQuestionsPage({ searchParams }) {
  return (
    <Suspense fallback={<FaqPageSkeleton />}>
      <FaqContent searchParams={searchParams} />
    </Suspense>
  );
}
