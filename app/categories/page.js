import { Suspense } from 'react';
import { fetchAllCategories } from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import EmptyState from '@/components/ui/EmptyState';
import ErrorState from '@/components/ui/ErrorState';
import { Skeleton } from '@/components/ui/Skeleton';
import CatalogCard from '@/components/catalog/CatalogCard';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Categories',
  description: 'Explore all furniture categories curated by Livora.',
};

function CategoriesSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Skeleton className="h-5 w-44" />
      <Skeleton className="h-10 w-60" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
          <Skeleton key={idx} className="h-64 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

async function CategoriesContent() {
  const { categories, baseUrl, error } = await fetchAllCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb items={[{ label: 'Categories' }]} />

      <div className="border-b border-sage pb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brown">
          Browse by Room &amp; Style
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-navy sm:text-4xl">
          All Categories
        </h1>
      </div>

      {error ? (
        <ErrorState title="Unable to Load Categories" message={error} />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories available yet"
          description="Furniture categories will appear here once published."
          actionLabel="Browse All Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <CategoriesContent />
    </Suspense>
  );
}
