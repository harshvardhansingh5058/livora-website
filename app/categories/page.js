import { Suspense } from 'react';
import { fetchAllCategories } from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Container from '@/components/ui/Container';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import CatalogCard from '@/components/catalog/CatalogCard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Categories',
  description: 'Browse all furniture categories at Livora.',
  alternates: {
    canonical: '/categories',
  },
};

function CategoriesSkeleton() {
  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-6">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="h-10 w-60" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <Skeleton key={idx} className="h-64 w-full" />
          ))}
        </div>
      </Container>
    </section>
  );
}

async function CategoriesContent() {
  const { categories, baseUrl, error } = await fetchAllCategories();

  return (
    <section className="livora-outer py-10 md:py-16">
      <Container className="space-y-8">
        <Breadcrumb items={[{ label: 'Categories' }]} />

        <div className="border-b border-border pb-4 text-left">
          <h1 className="font-serif text-[24px] md:text-[26px] font-bold text-navy leading-[1.2]">
            All Categories
          </h1>
        </div>

        {error ? (
          <ErrorState title="Unable to load categories" message={error} />
        ) : categories.length === 0 ? (
          <EmptyState
            title="No categories available yet"
            description="Furniture categories will appear here once published."
            actionLabel="Browse Products"
            actionHref="/products"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.map((cat) => (
              <CatalogCard
                key={cat._id}
                href={`/categories/${cat.slug}`}
                name={cat.name}
                image={cat.image}
                baseUrl={baseUrl}
                description={cat.description}
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoriesContent />
    </Suspense>
  );
}
