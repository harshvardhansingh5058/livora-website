import { Suspense } from 'react';
import { fetchHomePayload } from '@/lib/homeApi';
import HomeClient from '@/components/home/HomeClient';
import HomeSkeleton from '@/components/home/HomeSkeleton';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Livora — Handcrafted Wooden Furniture & Living Spaces',
  description:
    'Explore Livora’s curated collection of sofas, accent chairs, dining tables, and bestselling solid-wood furniture.',
  alternates: {
    canonical: '/',
  },
};

async function HomeContent() {
  const { data, baseUrls, error } = await fetchHomePayload();

  return (
    <HomeClient
      initialData={data}
      initialBaseUrls={baseUrls}
      initialError={error}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
