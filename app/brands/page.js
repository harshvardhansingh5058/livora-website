import { Suspense } from 'react';
import { fetchAllBrands } from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import CatalogCard from '@/components/catalog/CatalogCard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Brands',
  description: 'Furniture brands available at Livora.',
  alternates: {
    canonical: '/brands',
  },
};

function BrandsSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-56" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <Skeleton key={idx} className="h-64 w-full" />
          ))}
        </div>
      </Container>
    </section>
  );
}

async function BrandsContent() {
  const { brands, baseUrl, error } = await fetchAllBrands();

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: 'Brands' }]} />

        <div className="border-b border-border pb-4 text-left">
          <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
            Brands
          </h1>
        </div>

        {error ? (
          <ErrorState title="Unable to load brands" message={error} />
        ) : brands.length === 0 ? (
          <EmptyState
            title="No brands available yet"
            description="Furniture brands will appear here once published."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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
      </Container>
    </section>
  );
}

export default function BrandsPage() {
  return (
    <Suspense fallback={<BrandsSkeleton />}>
      <BrandsContent />
    </Suspense>
  );
}
