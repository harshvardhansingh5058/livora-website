import { Suspense } from 'react';
import { fetchAllBrands } from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import CatalogCard from '@/components/catalog/CatalogCard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Brands',
  description: 'Discover partner furniture brands and ateliers featured on Livora.',
};

function BrandsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-10 w-56" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
          <Skeleton key={idx} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

async function BrandsContent() {
  const { brands, baseUrl, error } = await fetchAllBrands();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: 'Brands' }]} />

      <div className="border-b border-sage pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          Partner Makers
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
          Our Brands
        </h1>
      </div>

      {error ? (
        <ErrorState title="Unable to Load Brands" message={error} />
      ) : brands.length === 0 ? (
        <EmptyState
          title="No brands available yet"
          description="Partner furniture brands will appear here once published."
          actionLabel="Browse All Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {brands.map((brand) => (
            <CatalogCard
              key={brand._id}
              href={`/brands/${brand.slug}`}
              name={brand.name}
              image={brand.image}
              baseUrl={baseUrl}
              description={brand.description}
              imageFit="contain"
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BrandsPage() {
  return (
    <Suspense fallback={<BrandsSkeleton />}>
      <BrandsContent />
    </Suspense>
  );
}
