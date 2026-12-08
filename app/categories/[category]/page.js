import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { imageUrl } from '@/lib/image';
import {
  fetchCategoryDetails,
  fetchScopedProductsAndFilters,
  fetchSubCategoriesForCategory,
} from '@/lib/catalogApi';
import Breadcrumb from '@/components/ui/Breadcrumb';
import CollectionBanner from '@/components/catalog/CollectionBanner';
import ProductsClient from '@/components/products/ProductsClient';
import ProductsPageSkeleton from '@/components/products/ProductsPageSkeleton';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { category: categorySlug } = await params;
  const { record, baseUrl } = await fetchCategoryDetails(categorySlug);

  if (!record) {
    return {
      title: 'Category Not Found',
      description: 'The requested furniture category could not be found.',
    };
  }

  const description =
    record.description ||
    `Explore handcrafted ${record.name} furniture at Livora.`;
  const ogImage = record.image ? imageUrl(baseUrl, record.image) : '';

  return {
    title: record.name,
    description,
    openGraph: {
      title: record.name,
      description,
      images: ogImage ? [{ url: ogImage, alt: record.name }] : [],
    },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { category: categorySlug } = await params;
  const resolvedSearch = await searchParams;

  const { record: category, baseUrl, notFound: isMissing } =
    await fetchCategoryDetails(categorySlug);

  if (isMissing || !category) {
    notFound();
  }

  const lockedScope = { category_slug: category.slug };

  const [{ items: subCategories }, productBundle] = await Promise.all([
    fetchSubCategoriesForCategory(category.slug),
    fetchScopedProductsAndFilters(lockedScope, resolvedSearch),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-16 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumb
        items={[
          { label: 'Categories', href: '/categories' },
          { label: category.name },
        ]}
      />

      <CollectionBanner
        eyebrow="Category Collection"
        title={category.name}
        description={category.description}
        image={category.image}
        baseUrl={baseUrl}
      />

      {subCategories.length > 0 && (
        <section aria-label="Subcategories" className="space-y-3">
          <h2 className="font-serif text-lg font-bold text-navy">
            Explore {category.name}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {subCategories.map((sub) => (
              <Link
                key={sub._id}
                href={`/categories/${category.slug}/${sub.slug}`}
                className="inline-flex items-center rounded-full border border-sage bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-navy hover:border-brown hover:bg-cream-soft hover:text-brown transition-colors"
              >
                {sub.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Suspense fallback={<ProductsPageSkeleton />}>
        <ProductsClient
          initialProducts={productBundle.initialProducts}
          initialBaseUrl={productBundle.initialBaseUrl}
          initialPaginate={productBundle.initialPaginate}
          initialError={productBundle.initialError}
          initialFilterData={productBundle.initialFilterData}
          lockedScope={lockedScope}
          basePath={`/categories/${category.slug}`}
          hideChrome
          manageDocumentTitle={false}
          emptyTitle="No products in this category yet"
          emptyDescription="Check back soon or browse other furniture categories in our catalogue."
        />
      </Suspense>
    </div>
  );
}
